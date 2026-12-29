import { ELEMENT_BY_SIGN, type AstroProfileResult, type PlanetKey } from "@/lib/astro/profile";
import type { ZodiacSign } from "@/lib/astro/signs";
import { ascendantSign } from "@/lib/astro/simple-reading";

/** Wie zwei Zeichen zueinander stehen, nach den vier Elementen. */
type Bond = "gleich" | "vertraut" | "ergaenzend" | "gegensaetzlich";

function bondOf(a: ZodiacSign, b: ZodiacSign): Bond {
  if (a === b) return "gleich";
  const ea = ELEMENT_BY_SIGN[a];
  const eb = ELEMENT_BY_SIGN[b];
  if (ea === eb) return "vertraut";
  const pair = [ea, eb].sort().join();
  return pair === "Feuer,Luft" || pair === "Erde,Wasser" ? "ergaenzend" : "gegensaetzlich";
}

type RowKey = "sun" | "moon" | "ascendant" | "venus" | "mars";

const ROWS: Array<{ key: RowKey; name: string; theme: string; text: Record<Bond, string> }> = [
  {
    key: "sun",
    name: "Sonne",
    theme: "Wer ihr im Kern seid",
    text: {
      gleich: "Ihr seid aus demselben Holz. Ihr versteht euch schnell, stolpert aber auch über dieselben Schwächen.",
      vertraut: "Ihr tickt ähnlich, ohne gleich zu sein. Vieles müsst ihr euch gar nicht erklären.",
      ergaenzend: "Ihr seid verschieden und bringt das Beste im anderen hervor. Einer gibt, was dem anderen fehlt.",
      gegensaetzlich: "Ihr seht die Welt mit anderen Augen. Das reibt manchmal, und genau daran wachst ihr.",
    },
  },
  {
    key: "moon",
    name: "Mond",
    theme: "Was ihr fühlt",
    text: {
      gleich: "Ihr fühlt auf dieselbe Weise. Ein Blick reicht oft, und der andere weiß Bescheid.",
      vertraut: "Eure Gefühle sprechen eine ähnliche Sprache. Trost zu geben fällt euch leicht.",
      ergaenzend: "Ihr fühlt unterschiedlich, tut euch aber gut. Der eine beruhigt, was den anderen bewegt.",
      gegensaetzlich: "Ihr braucht Verschiedenes, wenn es euch schlecht geht. Fragt nach, statt zu raten.",
    },
  },
  {
    key: "ascendant",
    name: "Aszendent",
    theme: "Wie ihr auf andere wirkt",
    text: {
      gleich: "Nach außen wirkt ihr wie ein eingespieltes Team. Man merkt sofort, dass ihr zusammengehört.",
      vertraut: "Ihr geht ähnlich auf Menschen zu. Gemeinsam unterwegs zu sein fühlt sich leicht an.",
      ergaenzend: "Der eine öffnet Türen, der andere hält sie offen. Zusammen kommt ihr gut an.",
      gegensaetzlich: "Euer erster Eindruck ist ganz verschieden. Wer euch als Paar trifft, ist oft überrascht.",
    },
  },
  {
    key: "venus",
    name: "Venus",
    theme: "Wie ihr liebt",
    text: {
      gleich: "Ihr zeigt Liebe auf dieselbe Art. Was du schenkst, kommt genau so an, wie du es meinst.",
      vertraut: "Ihr wünscht euch Ähnliches von der Liebe. Nähe entsteht bei euch ganz von selbst.",
      ergaenzend: "Ihr liebt verschieden, und das macht es spannend. Jeder lernt eine neue Art, Liebe zu zeigen.",
      gegensaetzlich: "Ihr zeigt Liebe so unterschiedlich, dass sie leicht übersehen wird. Sagt euch, was euch guttut.",
    },
  },
  {
    key: "mars",
    name: "Mars",
    theme: "Was euch antreibt",
    text: {
      gleich: "Ihr habt dasselbe Tempo. Zusammen bewegt ihr viel, im Streit gibt nur keiner gern nach.",
      vertraut: "Ihr packt Dinge ähnlich an. Gemeinsame Pläne kommen bei euch schnell ins Rollen.",
      ergaenzend: "Einer treibt an, der andere lenkt. So bekommt eure Kraft eine Richtung.",
      gegensaetzlich: "Der eine will sofort los, der andere braucht Zeit. Einigt euch zuerst auf das Tempo.",
    },
  },
];

function signOf(profile: AstroProfileResult, key: RowKey): ZodiacSign | null {
  if (key === "ascendant") return ascendantSign(profile);
  return profile.planets.find((p) => p.key === (key as PlanetKey))?.sign ?? null;
}

export type CoupleRow = {
  key: RowKey;
  name: string;
  theme: string;
  signA: ZodiacSign;
  signB: ZodiacSign;
  text: string;
};

export function buildCoupleRows(a: AstroProfileResult, b: AstroProfileResult): CoupleRow[] {
  return ROWS.flatMap(({ key, name, theme, text }) => {
    const signA = signOf(a, key);
    const signB = signOf(b, key);
    return signA && signB ? [{ key, name, theme, signA, signB, text: text[bondOf(signA, signB)] }] : [];
  });
}

/** Einfache Sprache für die acht Bereiche aus `buildDeepCompatibilityReport`. */
const DIMENSION_TEXT: Record<string, { label: string; strong: string; grow: string }> = {
  communication: {
    label: "Miteinander reden",
    strong: "Ihr findet schnell die richtigen Worte. Auch Schweres lässt sich bei euch aussprechen.",
    grow: "Hört erst zu Ende zu und sagt dann, was bei euch angekommen ist. Das erspart viele Missverständnisse.",
  },
  intimacy: {
    label: "Anziehung",
    strong: "Zwischen euch knistert es. Diese Spannung trägt euch auch durch müde Tage.",
    grow: "Nähe braucht bei euch Zeit nur für zwei. Plant sie bewusst ein, statt auf den Moment zu warten.",
  },
  emotional: {
    label: "Geborgenheit",
    strong: "Beieinander dürft ihr schwach sein. Das ist selten und viel wert.",
    grow: "Zieht sich einer zurück, ist das kein Nein zu dir. Sagt kurz, wann ihr weiterreden wollt.",
  },
  trust: {
    label: "Vertrauen",
    strong: "Auf euer Wort ist Verlass. Ihr könnt einander Freiheit lassen, ohne euch zu verlieren.",
    grow: "Sprecht offen aus, was ihr voneinander erwartet. Vertrauen wächst mit jedem gehaltenen Versprechen.",
  },
  conflict: {
    label: "Streit und Versöhnung",
    strong: "Ihr könnt streiten, ohne euch zu verletzen. Danach findet ihr wieder zusammen.",
    grow: "Bleibt bei einem Thema und lasst euch ausreden. Wer zuerst die Hand reicht, verliert nichts.",
  },
  growth: {
    label: "Aneinander wachsen",
    strong: "Ihr fordert euch heraus und kommt dadurch weiter. Langweilig wird es mit euch nicht.",
    grow: "Bei euch ist es angenehm ruhig. Probiert ab und zu gemeinsam etwas Neues aus.",
  },
  purpose: {
    label: "Gemeinsame Ziele",
    strong: "Ihr wollt in dieselbe Richtung. Das gibt eurer Verbindung einen Sinn.",
    grow: "Fragt euch einmal ganz in Ruhe: Was wollen wir in einem Jahr gemeinsam erlebt haben?",
  },
  longterm: {
    label: "Beständigkeit",
    strong: "Eure Verbindung kann lange halten. Ihr gebt nicht beim ersten Gegenwind auf.",
    grow: "Kleine feste Rituale tragen euch. Der Kaffee am Morgen zählt oft mehr als die große Geste.",
  },
};

export type CoupleDimension = {
  key: string;
  label: string;
  score: number;
  strong: string;
  grow: string;
};

/** Alle Bereiche, der stärkste zuerst. */
export function rankDimensions(dimensions: Array<{ key: string; score: number }>): CoupleDimension[] {
  return dimensions
    .flatMap(({ key, score }) => (DIMENSION_TEXT[key] ? [{ key, score, ...DIMENSION_TEXT[key] }] : []))
    .sort((a, b) => b.score - a.score);
}
