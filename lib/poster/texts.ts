import type { AstroProfileResult } from "@/lib/astro/profile";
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

/** Absätze unter dem Himmel; leer heißt: Poster ohne Text. */
export function posterTextLines(mode: PosterTextMode, customText: string, profile: AstroProfileResult): string[] {
  if (mode === "eigen") return customText ? [customText] : [];
  if (mode === "ohne") return [];
  const sun = profile.planets.find((p) => p.key === "sun")!.sign;
  const moon = profile.planets.find((p) => p.key === "moon")!.sign;
  return [SUN[signIndex(sun)]!, MOON[signIndex(moon)]!, ASCENDANT[signIndex(ascendantSign(profile))]!];
}
