import * as Astronomy from "astronomy-engine";
import { trueNorthNodeLongitude } from "@/lib/astro/lunar-points";
import { signFromEclipticLongitude } from "@/lib/astro/signs";

export type HumanDesignType =
  | "Generator"
  | "Manifesting Generator"
  | "Projector"
  | "Manifestor"
  | "Reflector";

export type HumanDesignAuthority =
  | "Emotional"
  | "Sacral"
  | "Splenic"
  | "Ego"
  | "Self-Projected"
  | "Mental"
  | "Lunar";

export type HumanDesignDefinition =
  | "No Definition"
  | "Single Definition"
  | "Split Definition"
  | "Triple Split Definition"
  | "Quadruple Split Definition";

export type HumanDesignActivation = {
  name: string;
  gate: number;
  line: number;
};

export type HumanDesignResult = {
  type: HumanDesignType;
  strategy: string;
  authority: HumanDesignAuthority;
  profile: `${number}/${number}`;
  incarnationTheme: string;
  signature: string;
  notSelfTheme: string;
  definition: HumanDesignDefinition;
  channels: string[];
  gates: number[];
  /** Tore der Persönlichkeit (Geburtszeit). */
  personalityGates: number[];
  /** Tore des Designs (unbewusste Seite). */
  designGates: number[];
  activations: {
    personality: HumanDesignActivation[];
    design: HumanDesignActivation[];
  };
  openCenters: string[];
  definedCenters: string[];
  incarnationCross: string;
  digestion: string;
  environment: string;
  motivation: string;
  perspective: string;
  cognition: string;
  profileData: HumanDesignProfileData;
};

export type HumanDesignCore = {
  type: HumanDesignType;
  strategy: string;
  authority: HumanDesignAuthority;
  profile: `${number}/${number}`;
  signature: string;
  notSelfTheme: string;
};

export type HumanDesignMechanics = {
  definition: HumanDesignDefinition;
  definedCenters: string[];
  openCenters: string[];
  channels: string[];
  gates: number[];
};

export type HumanDesignAdvanced = {
  incarnationTheme: string;
  incarnationCross: string;
  digestion: string;
  environment: string;
  motivation: string;
  perspective: string;
  cognition: string;
};

export type HumanDesignGuidance = {
  today: string[];
  week: string[];
  avoid: string[];
};

export type HumanDesignProfileData = {
  core: HumanDesignCore;
  mechanics: HumanDesignMechanics;
  advanced: HumanDesignAdvanced;
  guidance: HumanDesignGuidance;
};

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

const GATE_SPAN = 360 / 64;
const LINE_SPAN = GATE_SPAN / 6;
/** Das Rad beginnt mit Tor 41, Linie 1 bei 2°00'00" Wassermann. */
const GATE_OFFSET_DEG = 302;
const GATE_ORDER = [
  41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3, 27, 24, 2,
  23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56, 31, 33, 7, 4, 29, 59, 40,
  64, 47, 6, 46, 18, 48, 57, 32, 50, 28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10,
  58, 38, 54, 61, 60,
] as const;

type Center =
  | "Kopf"
  | "Ajna"
  | "Kehle"
  | "G"
  | "Herzzentrum"
  | "Milz"
  | "Solarplexus-Zentrum"
  | "Sakralzentrum"
  | "Wurzelzentrum";

type Channel = {
  a: number;
  b: number;
  centers: [Center, Center];
};

const CHANNELS: Channel[] = [
  { a: 64, b: 47, centers: ["Kopf", "Ajna"] },
  { a: 61, b: 24, centers: ["Kopf", "Ajna"] },
  { a: 63, b: 4, centers: ["Kopf", "Ajna"] },
  { a: 43, b: 23, centers: ["Ajna", "Kehle"] },
  { a: 17, b: 62, centers: ["Ajna", "Kehle"] },
  { a: 11, b: 56, centers: ["Ajna", "Kehle"] },
  { a: 48, b: 16, centers: ["Milz", "Kehle"] },
  { a: 57, b: 20, centers: ["Milz", "Kehle"] },
  { a: 45, b: 21, centers: ["Kehle", "Herzzentrum"] },
  { a: 12, b: 22, centers: ["Kehle", "Solarplexus-Zentrum"] },
  { a: 35, b: 36, centers: ["Kehle", "Solarplexus-Zentrum"] },
  { a: 31, b: 7, centers: ["Kehle", "G"] },
  { a: 8, b: 1, centers: ["Kehle", "G"] },
  { a: 33, b: 13, centers: ["Kehle", "G"] },
  { a: 20, b: 10, centers: ["Kehle", "G"] },
  { a: 20, b: 34, centers: ["Kehle", "Sakralzentrum"] },
  { a: 10, b: 57, centers: ["G", "Milz"] },
  { a: 10, b: 34, centers: ["G", "Sakralzentrum"] },
  { a: 25, b: 51, centers: ["G", "Herzzentrum"] },
  { a: 2, b: 14, centers: ["G", "Sakralzentrum"] },
  { a: 15, b: 5, centers: ["G", "Sakralzentrum"] },
  { a: 46, b: 29, centers: ["G", "Sakralzentrum"] },
  { a: 44, b: 26, centers: ["Milz", "Herzzentrum"] },
  { a: 32, b: 54, centers: ["Milz", "Wurzelzentrum"] },
  { a: 28, b: 38, centers: ["Milz", "Wurzelzentrum"] },
  { a: 18, b: 58, centers: ["Milz", "Wurzelzentrum"] },
  { a: 27, b: 50, centers: ["Milz", "Sakralzentrum"] },
  { a: 34, b: 57, centers: ["Sakralzentrum", "Milz"] },
  { a: 59, b: 6, centers: ["Sakralzentrum", "Solarplexus-Zentrum"] },
  { a: 3, b: 60, centers: ["Sakralzentrum", "Wurzelzentrum"] },
  { a: 42, b: 53, centers: ["Sakralzentrum", "Wurzelzentrum"] },
  { a: 9, b: 52, centers: ["Sakralzentrum", "Wurzelzentrum"] },
  { a: 37, b: 40, centers: ["Solarplexus-Zentrum", "Herzzentrum"] },
  { a: 41, b: 30, centers: ["Wurzelzentrum", "Solarplexus-Zentrum"] },
  { a: 39, b: 55, centers: ["Wurzelzentrum", "Solarplexus-Zentrum"] },
  { a: 19, b: 49, centers: ["Wurzelzentrum", "Solarplexus-Zentrum"] },
];

function gateFromLongitude(longitude: number): number {
  const normalized = mod(longitude - GATE_OFFSET_DEG, 360);
  const gateIndex = Math.floor(normalized / GATE_SPAN);
  return GATE_ORDER[gateIndex] as number;
}

function lineFromLongitude(longitude: number): number {
  const normalized = mod(longitude - GATE_OFFSET_DEG, 360);
  const inGate = mod(normalized, GATE_SPAN);
  return Math.min(6, Math.floor(inGate / LINE_SPAN) + 1);
}

/**
 * Farbe und Ton (je 1 bis 6) unterhalb der Linie.
 * Daraus ergeben sich die vier Variablen.
 */
function substructureFromLongitude(longitude: number): { color: number; tone: number } {
  const inLine = mod(longitude - GATE_OFFSET_DEG, 360) % LINE_SPAN;
  const colorSpan = LINE_SPAN / 6;
  const color = Math.min(5, Math.floor(inLine / colorSpan));
  const tone = Math.min(5, Math.floor((inLine - color * colorSpan) / (colorSpan / 6)));
  return { color: color + 1, tone: tone + 1 };
}

/** Ernährung: Farbe der Design-Sonne, Ton 1–3 links, 4–6 rechts. */
const DIGESTION: ReadonlyArray<readonly [string, string]> = [
  ["Konsekutiv", "Alternierend"],
  ["Offen", "Geschlossen"],
  ["Heiß", "Kalt"],
  ["Ruhig", "Nervös"],
  ["Hoch", "Tief"],
  ["Direkt", "Indirekt"],
];
const ENVIRONMENT = ["Höhlen", "Märkte", "Küchen", "Berge", "Täler", "Küsten"];
const MOTIVATION = ["Angst", "Hoffnung", "Verlangen", "Bedürfnis", "Schuld", "Unschuld"];
const PERSPECTIVE = [
  "Überleben",
  "Möglichkeit",
  "Macht",
  "Wollen",
  "Wahrscheinlichkeit",
  "Persönlich",
];
const COGNITION = [
  "Riechen",
  "Schmecken",
  "Äußeres Sehen",
  "Inneres Sehen",
  "Fühlen",
  "Berührung",
];

function crossAngleLabel(profile: string): string {
  if (profile === "4/1") return "Juxtapositions-Kreuz";
  return /^[56]/.test(profile) ? "Linkswinkeliges Kreuz" : "Rechtwinkeliges Kreuz";
}

const DEFINITIONS: HumanDesignDefinition[] = [
  "No Definition",
  "Single Definition",
  "Split Definition",
  "Triple Split Definition",
  "Quadruple Split Definition",
];

/** Anzeigenamen. Die internen Schlüssel bleiben für die Berechnung. */
export function labelHumanDesign(value: string): string {
  const labels: Record<string, string> = {
    "Manifesting Generator": "Manifestierender Generator",
    Projector: "Projektor",
    Reflector: "Reflektor",
    Emotional: "Emotional (Solarplexus)",
    Sacral: "Sakral",
    Splenic: "Milz",
    Ego: "Ego (Herz)",
    "Self-Projected": "Selbstprojiziert (G)",
    Mental: "Mental (Umfeld)",
    Lunar: "Mond",
    "No Definition": "Keine Definition",
    "Single Definition": "Einfache Definition",
    "Split Definition": "Geteilte Definition",
    "Triple Split Definition": "Dreifach geteilte Definition",
    "Quadruple Split Definition": "Vierfach geteilte Definition",
    Milz: "Milzzentrum",
    Kopf: "Kopfzentrum",
    Kehle: "Kehlzentrum",
    G: "G-Zentrum",
    Herzzentrum: "Herz",
    "Solarplexus-Zentrum": "Solarplexus",
    Sakralzentrum: "Sakralzentrum",
    Wurzelzentrum: "Wurzelzentrum",
  };
  return labels[value] ?? value;
}

function strategyForType(type: HumanDesignType): string {
  switch (type) {
    case "Generator":
      return "Warten, um zu reagieren.";
    case "Manifesting Generator":
      return "Reagieren, dann informieren und handeln.";
    case "Projector":
      return "Auf Einladung und Anerkennung warten.";
    case "Manifestor":
      return "Informieren, bevor du initiierst.";
    case "Reflector":
      return "Einen Mondzyklus abwarten, bevor du entscheidest.";
  }
}

function signatureForType(type: HumanDesignType): string {
  switch (type) {
    case "Generator":
    case "Manifesting Generator":
      return "Zufriedenheit";
    case "Projector":
      return "Erfolg";
    case "Manifestor":
      return "Frieden";
    case "Reflector":
      return "Überraschung";
  }
}

function notSelfForType(type: HumanDesignType): string {
  switch (type) {
    case "Generator":
    case "Manifesting Generator":
      return "Frustration";
    case "Projector":
      return "Verbitterung";
    case "Manifestor":
      return "Wut";
    case "Reflector":
      return "Enttäuschung";
  }
}

function guidanceForType(type: HumanDesignType): HumanDesignGuidance {
  switch (type) {
    case "Generator":
      return {
        today: [
          "Achte auf das erste Bauch-„Ja“/„Nein“, bevor du zusagst.",
          "Arbeite in klaren Blöcken an Aufgaben, die echte Resonanz erzeugen.",
        ],
        week: [
          "Streiche eine Verpflichtung, die nur aus Pflichtgefühl läuft.",
          "Plane zwei Reaktionsfenster, in denen du bewusst auf Chancen antwortest.",
        ],
        avoid: [
          "Aus dem Kopf initiieren, wenn dein Sakral kein klares Signal gibt.",
        ],
      };
    case "Manifesting Generator":
      return {
        today: [
          "Erst reagieren, dann kurz informieren und erst danach handeln.",
          "Erlaube dir, iterativ zu arbeiten statt sofort perfekt zu liefern.",
        ],
        week: [
          "Bündle ähnliche Aufgaben in Sprints, um dein Tempo sinnvoll zu nutzen.",
          "Baue bewusst Puffer ein, damit Kurswechsel nicht in Stress kippen.",
        ],
        avoid: ["Mehrere große Starts ohne Abschlussfenster parallel aufzuziehen."],
      };
    case "Projector":
      return {
        today: [
          "Setze auf Qualität statt Quantität: ein klarer Beitrag mit Tiefe.",
          "Achte auf Anerkennungssignale, bevor du Energie investierst.",
        ],
        week: [
          "Plane Regenerationsfenster, damit deine Wahrnehmung scharf bleibt.",
          "Führe ein kurzes Log: Wo wurdest du eingeladen – und wo nicht?",
        ],
        avoid: ["Dauerhaft wie ein Motor-Typ zu arbeiten und dich zu überlasten."],
      };
    case "Manifestor":
      return {
        today: [
          "Informiere betroffene Personen vor einem Richtungswechsel.",
          "Nutze deinen Initiationsimpuls für einen klaren ersten Schritt.",
        ],
        week: [
          "Definiere 1–2 Initiativen, die wirklich dir gehören.",
          "Setze Grenzen bei Mikro-Management von außen.",
        ],
        avoid: ["Impulse zu unterdrücken, bis Frust oder Wut hochkochen."],
      };
    case "Reflector":
      return {
        today: [
          "Beobachte dein Umfeld: Wo fühlst du Weite, wo Enge?",
          "Notiere deine Stimmung im Tagesverlauf ohne sofort zu bewerten.",
        ],
        week: [
          "Große Entscheidungen über mehrere Tage spiegeln.",
          "Zeit in unterstützenden Räumen und Menschen bewusst erhöhen.",
        ],
        avoid: ["Schnelle Festlegungen unter Druck ohne inneren Zyklus."],
      };
  }
}

function authorityTip(authority: HumanDesignAuthority) {
  switch (authority) {
    case "Emotional":
      return "Wichtige Entscheidungen nicht im emotionalen Peak treffen, sondern über Wellen klären.";
    case "Sacral":
      return "Auf den unmittelbaren Körperimpuls achten: expansiv = ja, zusammenziehend = nein.";
    case "Splenic":
      return "Der erste leise Sicherheitsimpuls ist oft der richtige – nicht zerdenken.";
    case "Ego":
      return "Prüfen, ob du wirklich willst – nicht nur, ob du kannst.";
    case "Self-Projected":
      return "Entscheidungen laut aussprechen und auf innere Klarheit in der Stimme achten.";
    case "Mental":
      return "Mit vertrauten Menschen laut durchsprechen und prüfen, ob sich der Ort richtig anfühlt.";
    case "Lunar":
      return "Entscheidungen über Zeit und Spiegelung reifen lassen.";
  }
}

function sunLongitudeAt(dateUtc: Date): number {
  return Astronomy.SunPosition(new Astronomy.AstroTime(dateUtc)).elon;
}

/** Zeitpunkt, an dem die Sonne exakt 88° vor ihrem Geburtsstand war. */
function findDesignDateUtc(birthDateUtc: Date): Date {
  const target = mod(sunLongitudeAt(birthDateUtc) - 88, 360);
  const start = new Date(birthDateUtc.getTime() - 100 * 86400000);
  const found = Astronomy.SearchSunLongitude(target, start, 25);
  if (!found) throw new Error("Design-Zeitpunkt nicht gefunden.");
  return found.date;
}

const PLANET_LABELS = [
  ["sun", "Sonne"],
  ["earth", "Erde"],
  ["north_node", "Nordknoten"],
  ["south_node", "Südknoten"],
  ["moon", "Mond"],
  ["mercury", "Merkur"],
  ["venus", "Venus"],
  ["mars", "Mars"],
  ["jupiter", "Jupiter"],
  ["saturn", "Saturn"],
  ["uranus", "Uranus"],
  ["neptune", "Neptun"],
  ["pluto", "Pluto"],
] as const;

function planetActivations(longitudes: Record<string, number>): HumanDesignActivation[] {
  return PLANET_LABELS.map(([key, name]) => {
    const longitude = longitudes[key] ?? 0;
    return {
      name,
      gate: gateFromLongitude(longitude),
      line: lineFromLongitude(longitude),
    };
  });
}

function collectPlanetLongitudes(dateUtc: Date): Record<string, number> {
  const t = new Astronomy.AstroTime(dateUtc);
  const moonLon = Astronomy.Ecliptic(
    Astronomy.GeoVector(Astronomy.Body.Moon, dateUtc, true),
  ).elon;
  const northNode = trueNorthNodeLongitude(dateUtc);
  return {
    north_node: northNode,
    south_node: mod(northNode + 180, 360),
    sun: Astronomy.SunPosition(t).elon,
    earth: mod(Astronomy.SunPosition(t).elon + 180, 360),
    moon: moonLon,
    mercury: Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Mercury, dateUtc, true))
      .elon,
    venus: Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Venus, dateUtc, true)).elon,
    mars: Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Mars, dateUtc, true)).elon,
    jupiter: Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Jupiter, dateUtc, true))
      .elon,
    saturn: Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Saturn, dateUtc, true)).elon,
    uranus: Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Uranus, dateUtc, true)).elon,
    neptune: Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Neptune, dateUtc, true))
      .elon,
    pluto: Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Pluto, dateUtc, true)).elon,
  };
}

function hasPath(adjacency: Map<Center, Set<Center>>, from: Center, to: Center): boolean {
  if (from === to) return true;
  const seen = new Set<Center>([from]);
  const queue: Center[] = [from];
  while (queue.length > 0) {
    const current = queue.shift() as Center;
    const neighbors = adjacency.get(current) ?? new Set<Center>();
    for (const n of neighbors) {
      if (n === to) return true;
      if (!seen.has(n)) {
        seen.add(n);
        queue.push(n);
      }
    }
  }
  return false;
}

export function buildHumanDesignResult(input: {
  dateUtc: Date;
}): HumanDesignResult {
  const birthLongitudes = collectPlanetLongitudes(input.dateUtc);
  const designDateUtc = findDesignDateUtc(input.dateUtc);
  const designLongitudes = collectPlanetLongitudes(designDateUtc);

  const consciousSunGate = gateFromLongitude(birthLongitudes.sun);
  const consciousEarthGate = gateFromLongitude(birthLongitudes.earth);
  const designSunGate = gateFromLongitude(designLongitudes.sun);
  const designEarthGate = gateFromLongitude(designLongitudes.earth);

  const consciousSunLine = lineFromLongitude(birthLongitudes.sun);
  const designSunLine = lineFromLongitude(designLongitudes.sun);
  const profile = `${consciousSunLine}/${designSunLine}` as const;

  const activatedGates = new Set<number>();
  for (const lon of Object.values(birthLongitudes)) {
    activatedGates.add(gateFromLongitude(lon));
  }
  for (const lon of Object.values(designLongitudes)) {
    activatedGates.add(gateFromLongitude(lon));
  }
  const gates = Array.from(activatedGates).sort((a, b) => a - b);

  const personalityGateSet = new Set<number>();
  for (const lon of Object.values(birthLongitudes)) {
    personalityGateSet.add(gateFromLongitude(lon));
  }
  const designGateSet = new Set<number>();
  for (const lon of Object.values(designLongitudes)) {
    designGateSet.add(gateFromLongitude(lon));
  }
  const personalityGates = Array.from(personalityGateSet).sort((a, b) => a - b);
  const designGates = Array.from(designGateSet).sort((a, b) => a - b);
  const activations = {
    personality: planetActivations(birthLongitudes),
    design: planetActivations(designLongitudes),
  };

  const definedChannelObjects = CHANNELS.filter(
    (c) => activatedGates.has(c.a) && activatedGates.has(c.b),
  );
  const channels = definedChannelObjects.map((c) => `${c.a}-${c.b}`);

  const definedCenterSet = new Set<Center>();
  for (const c of definedChannelObjects) {
    definedCenterSet.add(c.centers[0]);
    definedCenterSet.add(c.centers[1]);
  }
  const allCenters: Center[] = [
    "Kopf",
    "Ajna",
    "Kehle",
    "G",
    "Herzzentrum",
    "Milz",
    "Solarplexus-Zentrum",
    "Sakralzentrum",
    "Wurzelzentrum",
  ];
  const definedCenters = allCenters.filter((x) => definedCenterSet.has(x));
  const openCenters = allCenters.filter((x) => !definedCenterSet.has(x));

  const adjacency = new Map<Center, Set<Center>>();
  for (const center of allCenters) adjacency.set(center, new Set<Center>());
  for (const c of definedChannelObjects) {
    adjacency.get(c.centers[0])?.add(c.centers[1]);
    adjacency.get(c.centers[1])?.add(c.centers[0]);
  }

  const sacralDefined = definedCenterSet.has("Sakralzentrum");
  const solarDefined = definedCenterSet.has("Solarplexus-Zentrum");
  const splenicDefined = definedCenterSet.has("Milz");
  const egoDefined = definedCenterSet.has("Herzzentrum");
  const gDefined = definedCenterSet.has("G");
  const throatDefined = definedCenterSet.has("Kehle");

  const motorCenters: Center[] = [
    "Sakralzentrum",
    "Herzzentrum",
    "Solarplexus-Zentrum",
    "Wurzelzentrum",
  ];
  const throatMotorConnected =
    throatDefined &&
    motorCenters.some(
      (mc) => definedCenterSet.has(mc) && hasPath(adjacency, mc, "Kehle"),
    );

  const type: HumanDesignType =
    definedChannelObjects.length === 0
      ? "Reflector"
      : sacralDefined
        ? throatMotorConnected
          ? "Manifesting Generator"
          : "Generator"
        : throatMotorConnected
          ? "Manifestor"
          : "Projector";

  const authority: HumanDesignAuthority =
    type === "Reflector"
      ? "Lunar"
      : solarDefined
        ? "Emotional"
        : sacralDefined
          ? "Sacral"
          : splenicDefined
            ? "Splenic"
            : egoDefined
              ? "Ego"
              : gDefined
                ? "Self-Projected"
                : "Mental";

  const components = new Set<Center>();
  let componentCount = 0;
  for (const c of definedCenters) {
    if (components.has(c)) continue;
    componentCount += 1;
    const queue: Center[] = [c];
    while (queue.length > 0) {
      const cur = queue.shift() as Center;
      if (components.has(cur)) continue;
      components.add(cur);
      for (const n of adjacency.get(cur) ?? new Set<Center>()) {
        if (!components.has(n)) queue.push(n);
      }
    }
  }

  const definition = DEFINITIONS[Math.min(componentCount, 4)] as HumanDesignDefinition;

  const incarnationTheme = `${signFromEclipticLongitude(
    birthLongitudes.sun,
  )} · Tor ${consciousSunGate}/${consciousEarthGate}`;
  const incarnationCross = `${crossAngleLabel(profile)} (${consciousSunGate}/${consciousEarthGate} | ${designSunGate}/${designEarthGate})`;

  const designSun = substructureFromLongitude(designLongitudes.sun);
  const designNode = substructureFromLongitude(designLongitudes.north_node);
  const personalitySun = substructureFromLongitude(birthLongitudes.sun);
  const personalityNode = substructureFromLongitude(birthLongitudes.north_node);
  const digestion = DIGESTION[designSun.color - 1]![designSun.tone <= 3 ? 0 : 1];
  const environment = ENVIRONMENT[designNode.color - 1]!;
  const motivation = MOTIVATION[personalitySun.color - 1]!;
  const perspective = PERSPECTIVE[personalityNode.color - 1]!;
  const cognition = COGNITION[designSun.tone - 1]!;
  const baseGuidance = guidanceForType(type);
  const profileData: HumanDesignProfileData = {
    core: {
      type,
      strategy: strategyForType(type),
      authority,
      profile,
      signature: signatureForType(type),
      notSelfTheme: notSelfForType(type),
    },
    mechanics: {
      definition,
      definedCenters,
      openCenters,
      channels,
      gates,
    },
    advanced: {
      incarnationTheme,
      incarnationCross,
      digestion,
      environment,
      motivation,
      perspective,
      cognition,
    },
    guidance: {
      today: [...baseGuidance.today, authorityTip(authority)],
      week: baseGuidance.week,
      avoid: baseGuidance.avoid,
    },
  };

  return {
    type,
    strategy: strategyForType(type),
    authority,
    profile,
    incarnationTheme,
    signature: signatureForType(type),
    notSelfTheme: notSelfForType(type),
    definition,
    channels,
    gates,
    personalityGates,
    designGates,
    activations,
    openCenters,
    definedCenters,
    incarnationCross,
    digestion,
    environment,
    motivation,
    perspective,
    cognition,
    profileData,
  };
}
