import type { AstroProfileResult } from "@/lib/astro/profile";
import { bondOf, variantOf, type Bond } from "@/lib/astro/couple-reading";
import { signIndex } from "@/lib/astro/sign-texts";
import { ascendantSign } from "@/lib/astro/simple-reading";
import type { PosterTextMode } from "@/lib/poster/product";

/**
 * Sätze für die Wand: kurz, warm und für sich verständlich.
 * Reihenfolge Widder bis Fische; aus Sonne, Mond und Aszendent entstehen 1.728 Kombinationen.
 */
const SUN = [
  "Du gehst mutig voran, wenn andere noch zögern.",
  "Was du mit Liebe aufbaust, das hat Bestand.",
  "Deine Neugier macht aus jedem Tag eine Entdeckung.",
  "Dein großes Herz gibt anderen ein Zuhause.",
  "Wo du bist, wird es wärmer und heller.",
  "Du siehst, was andere brauchen, und bist einfach da.",
  "Du bringst Schönheit und Frieden in die Welt.",
  "Du blickst tiefer als andere und liebst mit ganzer Kraft.",
  "Du folgst deiner Sehnsucht und machst anderen Mut.",
  "Du gehst deinen Weg, ruhig, stark und voller Ausdauer.",
  "Du denkst frei und zeigst anderen neue Wege.",
  "Du fühlst, was zwischen den Worten liegt.",
];

const MOON = [
  "Dein Herz ist ehrlich und brennt für das, was es liebt.",
  "In dir wohnt eine Ruhe, die auch anderen guttut.",
  "In dir ist immer Platz für ein Lachen und neue Ideen.",
  "Du liebst tief und vergisst nie, wer dir wichtig ist.",
  "Deine Wärme lässt andere über sich hinauswachsen.",
  "Deine Liebe steckt in den kleinen Dingen.",
  "Dein Herz sucht die Harmonie und findet immer das Gute.",
  "Wem du dein Herz schenkst, dem schenkst du es ganz.",
  "In dir lebt die Zuversicht, dass alles gut wird.",
  "Hinter deiner Stärke schlägt ein treues, weiches Herz.",
  "Dein Herz gehört dir, und deine Freunde sind Familie.",
  "Deine Träume sind so weit wie das Meer.",
];

const ASCENDANT = [
  "Dein Mut steckt an.",
  "Bei dir kommen Menschen zur Ruhe.",
  "Mit dir wird jedes Gespräch lebendig.",
  "Bei dir fühlt man sich willkommen.",
  "Dein Strahlen bleibt in Erinnerung.",
  "Auf dich ist Verlass.",
  "Dein Lächeln öffnet Türen.",
  "Dein Blick geht unter die Haut.",
  "Mit dir beginnt jedes Abenteuer.",
  "Deine Stärke gibt anderen Halt.",
  "Dich gibt es nur einmal.",
  "Deine Sanftheit berührt.",
];

/**
 * Letzte Zeile des Posters. Beim eigenen Text und ohne Text steht dort nur der Name,
 * damit niemand ungefragt einen Satz auf sein Poster bekommt.
 */
export function posterSignature(mode: PosterTextMode, couple = false): string {
  if (mode !== "vorschlag") return "Zeichen des Universums";
  return couple ? "Ihr zwei seid ein Zeichen des Universums." : "Du bist ein Zeichen des Universums.";
}

/** Absätze unter dem Himmel; leer heißt: Poster ohne Text. */
export function posterTextLines(mode: PosterTextMode, customText: string, profile: AstroProfileResult): string[] {
  if (mode === "eigen") return customText ? [customText] : [];
  if (mode === "ohne") return [];
  const sun = profile.planets.find((p) => p.key === "sun")!.sign;
  const moon = profile.planets.find((p) => p.key === "moon")!.sign;
  return [SUN[signIndex(sun)]!, MOON[signIndex(moon)]!, ASCENDANT[signIndex(ascendantSign(profile))]!];
}

const COUPLE_SUN: Record<Bond, [string, string]> = {
  gleich: ["Zwei aus demselben Holz, die sich ohne Worte verstehen.", "Ihr habt einander gefunden und euch selbst wiedererkannt."],
  vertraut: ["Ihr versteht euch, ohne viel erklären zu müssen.", "Zwei, die in dieselbe Richtung träumen."],
  ergaenzend: ["Ihr seid verschieden und bringt das Beste im anderen hervor.", "Was der eine beginnt, bringt der andere zum Blühen."],
  gegensaetzlich: ["Zwei Welten, die sich gefunden haben.", "Verschieden wie Tag und Nacht, und zusammen ein ganzer Himmel."],
};

const COUPLE_MOON: Record<Bond, [string, string]> = {
  gleich: ["Eure Herzen schlagen im selben Takt.", "Ein Blick genügt, und ihr wisst Bescheid."],
  vertraut: ["Eure Gefühle sprechen dieselbe Sprache.", "Beieinander seid ihr zu Hause."],
  ergaenzend: ["Euer Glück liegt darin, dass ihr euch ergänzt.", "Was dem einen fehlt, schenkt ihm der andere."],
  gegensaetzlich: ["Eure Herzen sind verschieden, eure Liebe ist eine.", "Ihr entdeckt einander jeden Tag neu."],
};

/** Zwei Sätze über das Paar aus Sonne und Mond, unabhängig von der Reihenfolge der Personen. */
export function coupleTextLines(
  mode: PosterTextMode,
  customText: string,
  a: AstroProfileResult,
  b: AstroProfileResult,
): string[] {
  if (mode === "eigen") return customText ? [customText] : [];
  if (mode === "ohne") return [];
  return (["sun", "moon"] as const).map((key) => {
    const signA = a.planets.find((p) => p.key === key)!.sign;
    const signB = b.planets.find((p) => p.key === key)!.sign;
    const variant = variantOf(signIndex(signA), signIndex(signB)) % 2;
    return (key === "sun" ? COUPLE_SUN : COUPLE_MOON)[bondOf(signA, signB)][variant]!;
  });
}
