import { ELEMENT_BY_SIGN, type AstroProfileResult, type PlanetKey } from "@/lib/astro/profile";
import { signIndex } from "@/lib/astro/sign-texts";
import type { ZodiacSign } from "@/lib/astro/signs";
import { ascendantSign } from "@/lib/astro/simple-reading";

/** Wie zwei Zeichen zueinander stehen, nach den vier Elementen. */
export type Bond = "gleich" | "vertraut" | "ergaenzend" | "gegensaetzlich";

export function bondOf(a: ZodiacSign, b: ZodiacSign): Bond {
  if (a === b) return "gleich";
  const ea = ELEMENT_BY_SIGN[a];
  const eb = ELEMENT_BY_SIGN[b];
  if (ea === eb) return "vertraut";
  const pair = [ea, eb].sort().join();
  return pair === "Feuer,Luft" || pair === "Erde,Wasser" ? "ergaenzend" : "gegensaetzlich";
}

/** Verteilt Zeichenpaare gleichmäßig auf drei Textfassungen. */
export function variantOf(a: number, b: number): number {
  const low = Math.min(a, b);
  const high = Math.max(a, b);
  return (low + Math.floor((high - low) / 2)) % 3;
}

type RowKey = "sun" | "moon" | "ascendant" | "venus" | "mars";

const ROWS: Array<{ key: RowKey; name: string; theme: string; text: Record<Bond, [string, string, string]> }> = [
  {
    key: "sun",
    name: "Sonne",
    theme: "Wer ihr im Kern seid",
    text: {
      gleich: [
        "Ihr seid aus demselben Holz. Ihr versteht euch schnell, stolpert aber auch über dieselben Schwächen.",
        "Ihr schaut einander an und erkennt euch selbst. Das tut gut und fordert euch zugleich.",
        "Zwei vom selben Schlag. Gebt euch genug Raum, damit jeder auch er selbst bleibt.",
      ],
      vertraut: [
        "Ihr tickt ähnlich, ohne gleich zu sein. Vieles müsst ihr euch gar nicht erklären.",
        "Eure Grundhaltung zum Leben passt zusammen. Das spürt ihr oft schon beim ersten Gespräch.",
        "Was dem einen wichtig ist, leuchtet dem anderen ein. Das ist ein gutes Fundament.",
      ],
      ergaenzend: [
        "Ihr seid verschieden und bringt das Beste im anderen hervor. Einer gibt, was dem anderen fehlt.",
        "Ihr macht einander größer. Was der eine anstößt, bringt der andere zum Blühen.",
        "Zusammen habt ihr mehr Farben als jeder allein. Genau das macht euch interessant.",
      ],
      gegensaetzlich: [
        "Ihr seht die Welt mit anderen Augen. Das reibt manchmal, und genau daran wachst ihr.",
        "Ihr lebt nach verschiedenen Regeln. Wer neugierig bleibt, entdeckt im anderen eine neue Welt.",
        "Bei euch prallen zwei Welten aufeinander. Mit Respekt wird daraus etwas Besonderes.",
      ],
    },
  },
  {
    key: "moon",
    name: "Mond",
    theme: "Was ihr fühlt",
    text: {
      gleich: [
        "Ihr fühlt auf dieselbe Weise. Ein Blick reicht oft, und der andere weiß Bescheid.",
        "Ihr braucht dasselbe, um euch geborgen zu fühlen. Das schafft schnell Vertrauen.",
        "Eure Herzen schlagen im gleichen Takt. Achtet nur darauf, euch nicht gegenseitig hinunterzuziehen.",
      ],
      vertraut: [
        "Eure Gefühle sprechen eine ähnliche Sprache. Trost zu geben fällt euch leicht.",
        "Ihr spürt, was der andere gerade braucht. Viele Worte sind dafür nicht nötig.",
        "Nach einem schweren Tag seid ihr füreinander ein guter Ort.",
      ],
      ergaenzend: [
        "Ihr fühlt unterschiedlich, tut euch aber gut. Der eine beruhigt, was den anderen bewegt.",
        "Wo der eine fühlt, findet der andere Worte oder Halt. Das ist ein schönes Zusammenspiel.",
        "Ihr tröstet auf verschiedene Weise. Zusammen ist für jeden Kummer etwas dabei.",
      ],
      gegensaetzlich: [
        "Ihr braucht Verschiedenes, wenn es euch schlecht geht. Fragt nach, statt zu raten.",
        "Der eine will reden, der andere erst einmal Ruhe. Beides ist in Ordnung, wenn ihr es wisst.",
        "Eure Gefühle haben verschiedene Sprachen. Mit etwas Geduld lernt ihr zu übersetzen.",
      ],
    },
  },
  {
    key: "ascendant",
    name: "Aszendent",
    theme: "Wie ihr auf andere wirkt",
    text: {
      gleich: [
        "Nach außen wirkt ihr wie ein eingespieltes Team. Man merkt sofort, dass ihr zusammengehört.",
        "Ihr macht auf andere denselben Eindruck. Manche halten euch fast für Geschwister.",
        "Ihr begegnet der Welt auf dieselbe Art. Das macht gemeinsame Auftritte einfach.",
      ],
      vertraut: [
        "Ihr geht ähnlich auf Menschen zu. Gemeinsam unterwegs zu sein fühlt sich leicht an.",
        "Euer erster Eindruck passt zusammen. Freunde des einen werden schnell Freunde des anderen.",
        "Neuen Situationen begegnet ihr ähnlich. Da muss keiner den anderen ziehen.",
      ],
      ergaenzend: [
        "Der eine öffnet Türen, der andere hält sie offen. Zusammen kommt ihr gut an.",
        "Wo der eine zögert, geht der andere voran. Nebeneinander wirkt ihr beide noch ein Stück lebendiger.",
        "Ihr zieht verschiedene Menschen an. Euer Freundeskreis wird dadurch bunt.",
      ],
      gegensaetzlich: [
        "Euer erster Eindruck ist ganz verschieden. Wer euch als Paar trifft, ist oft überrascht.",
        "Beim Kennenlernen habt ihr euch vielleicht erst einmal falsch eingeschätzt. Der zweite Blick lohnt sich.",
        "Ihr geht ganz verschieden auf Menschen zu. Sprecht euch ab, bevor ihr gemeinsam auftretet.",
      ],
    },
  },
  {
    key: "venus",
    name: "Venus",
    theme: "Wie ihr liebt",
    text: {
      gleich: [
        "Ihr zeigt Liebe auf dieselbe Art. Was du schenkst, kommt genau so an, wie du es meinst.",
        "Eure Vorstellung von Liebe ist dieselbe. Ihr müsst kaum raten, was dem anderen gefällt.",
        "Ihr genießt dieselben Dinge. Aus kleinen Momenten werden bei euch schöne Erinnerungen.",
      ],
      vertraut: [
        "Ihr wünscht euch Ähnliches von der Liebe. Nähe entsteht bei euch ganz von selbst.",
        "Eure Zärtlichkeit passt zusammen. Ihr fühlt euch beim anderen gemeint.",
        "Ihr habt einen ähnlichen Geschmack und ähnliche Träume. Das macht den Alltag schön.",
      ],
      ergaenzend: [
        "Ihr liebt verschieden, und das macht es spannend. Jeder lernt eine neue Art, Liebe zu zeigen.",
        "Der eine bringt Wärme, der andere Leichtigkeit oder Ruhe. So bleibt eure Liebe lebendig.",
        "Ihr überrascht euch gegenseitig. Was dem einen fehlt, bringt oft der andere mit.",
      ],
      gegensaetzlich: [
        "Ihr zeigt Liebe so unterschiedlich, dass sie leicht übersehen wird. Sagt euch, was euch guttut.",
        "Was für den einen Liebe ist, fällt dem anderen vielleicht gar nicht auf. Erzählt euch davon.",
        "Ihr habt verschiedene Wünsche an die Liebe. Trefft euch in der Mitte, dann wird sie reich.",
      ],
    },
  },
  {
    key: "mars",
    name: "Mars",
    theme: "Was euch antreibt",
    text: {
      gleich: [
        "Ihr habt dasselbe Tempo. Zusammen bewegt ihr viel, im Streit gibt nur keiner gern nach.",
        "Ihr wollt etwas auf dieselbe Weise. Als Team seid ihr kaum aufzuhalten.",
        "Eure Energie ist die gleiche. Sucht euch ein gemeinsames Ziel, sonst messt ihr euch aneinander.",
      ],
      vertraut: [
        "Ihr packt Dinge ähnlich an. Gemeinsame Pläne kommen bei euch schnell ins Rollen.",
        "Ihr habt ein ähnliches Tempo. Einen gemeinsamen Umzug oder eine Reise bekommt ihr gut hin.",
        "Wenn einer loslegt, zieht der andere gern mit.",
      ],
      ergaenzend: [
        "Einer treibt an, der andere lenkt. So bekommt eure Kraft eine Richtung.",
        "Der eine hat den Funken, der andere den langen Atem. Zusammen bringt ihr Dinge zu Ende.",
        "Ihr spornt euch an, ohne euch im Weg zu stehen.",
      ],
      gegensaetzlich: [
        "Der eine will sofort los, der andere braucht Zeit. Einigt euch zuerst auf das Tempo.",
        "Im Streit reagiert ihr verschieden. Eine kurze Pause hilft euch mehr als das letzte Wort.",
        "Ihr packt Dinge ganz anders an. Teilt euch die Aufgaben auf, dann läuft es.",
      ],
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

/** `skip` nennt, was ohne Uhrzeit oder Ort nicht sicher ist. */
export function buildCoupleRows(
  a: AstroProfileResult,
  b: AstroProfileResult,
  skip: readonly string[] = [],
): CoupleRow[] {
  return ROWS.flatMap(({ key, name, theme, text }) => {
    if (skip.includes(key)) return [];
    const signA = signOf(a, key);
    const signB = signOf(b, key);
    if (!signA || !signB) return [];
    // Ohne Zufall: Dasselbe Paar liest immer denselben Text, auch mit vertauschten Rollen.
    const variant = variantOf(signIndex(signA), signIndex(signB));
    return [{ key, name, theme, signA, signB, text: text[bondOf(signA, signB)][variant]! }];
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
