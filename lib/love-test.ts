import type { ZodiacSign } from "@/lib/astro/signs";

/** Inhalte des Liebes-Tests. Website und Guide nutzen dieselben Texte. */
export const LOVE_TEST_PATH = "/liebes-test";
export const LOVE_GUIDE_PDF = "/downloads/Dein-Liebesmuster.pdf";

export type LovePatternKey = "kuemmern" | "warten" | "mauer" | "sturm";

export type LovePattern = {
  name: string;
  claim: string;
  text: string;
  why: string;
  sentence: string;
  step: string;
};

export const LOVE_PATTERNS: Record<LovePatternKey, LovePattern> = {
  kuemmern: {
    name: "Das Kümmern",
    claim: "Du gibst, bis nichts mehr übrig ist.",
    text: "Du merkst sofort, was der andere braucht, und bist schon unterwegs. Das macht dich liebenswert. Nur zieht es oft Menschen an, die gern nehmen. Und irgendwann fragst du dich, wer sich eigentlich um dich kümmert.",
    why: "Vielleicht hast du früh gelernt: Ich werde geliebt, wenn ich nützlich bin.",
    sentence: "Ich helfe dir gern. Heute brauche ich aber selbst jemanden.",
    step: "Bitte diese Woche einmal um etwas Kleines. Und warte ab, statt es doch selbst zu machen.",
  },
  warten: {
    name: "Das Warten",
    claim: "Du hoffst, dass es der andere von selbst merkt.",
    text: "Du spürst genau, was dir fehlt. Du sagst es nur nicht. Stattdessen machst du Andeutungen, wirst still und bist enttäuscht, wenn nichts kommt. Der andere ahnt oft nicht einmal, dass etwas war.",
    why: "Vielleicht hast du früh gelernt: Wünsche machen Ärger, also behalte ich sie für mich.",
    sentence: "Ich habe dir etwas nicht gesagt, und das war unfair. Ich wünsche mir, dass …",
    step: "Such dir einen kleinen Wunsch aus und sprich ihn aus, bevor du enttäuscht bist.",
  },
  mauer: {
    name: "Die Mauer",
    claim: "Du gehst innerlich, sobald es ernst wird.",
    text: "Am Anfang bist du offen. Dann kommt jemand wirklich nah, und du findest plötzlich Fehler, brauchst Abstand oder hast viel zu tun. Du willst Liebe. Aber sie soll dich nicht verletzen können.",
    why: "Vielleicht hast du früh gelernt: Auf mich selbst ist Verlass, auf andere nicht immer.",
    sentence: "Ich brauche gerade etwas Ruhe. Das hat nichts mit dir zu tun. Morgen Abend bin ich wieder da.",
    step: "Wenn du dich das nächste Mal zurückziehst, sag dazu, wann du wiederkommst.",
  },
  sturm: {
    name: "Der Sturm",
    claim: "Ohne Herzklopfen glaubst du nicht, dass es Liebe ist.",
    text: "Du liebst mit allem, was du hast. Große Nähe, großer Streit, große Versöhnung. Ein ruhiger Mensch kommt dir schnell langweilig vor. Dabei ist Ruhe manchmal kein Mangel, sondern Sicherheit.",
    why: "Vielleicht hast du früh gelernt: Aufmerksamkeit gibt es, wenn es laut wird.",
    sentence: "Ich bin gerade zu aufgewühlt. Gib mir zwanzig Minuten, dann reden wir in Ruhe.",
    step: "Gib einem Menschen, der dir „zu ruhig“ war, eine zweite Chance. Oder genieße einen Abend, an dem nichts passiert.",
  },
};

export type LoveQuestion = {
  question: string;
  answers: Record<LovePatternKey, string>;
};

export const LOVE_QUESTIONS: readonly LoveQuestion[] = [
  {
    question: "Ihr hattet Streit. Was machst du?",
    answers: {
      kuemmern: "Ich mache den ersten Schritt, egal wer angefangen hat.",
      warten: "Ich warte, ob sich der andere meldet.",
      mauer: "Ich will erst mal ein paar Tage nichts hören.",
      sturm: "Ich will es sofort klären, auch nachts um zwei.",
    },
  },
  {
    question: "Du wünschst dir mehr Nähe. Und dann?",
    answers: {
      kuemmern: "Ich tue dem anderen etwas Gutes. Vielleicht kommt etwas zurück.",
      warten: "Ich mache Andeutungen.",
      mauer: "Ich sage mir, dass ich das nicht brauche.",
      sturm: "Man merkt es mir an. Deutlich.",
    },
  },
  {
    question: "Du lernst jemanden kennen. Alles läuft ruhig und gut.",
    answers: {
      kuemmern: "Ich überlege, was dieser Mensch von mir braucht.",
      warten: "Ich warte auf das nächste Zeichen von ihm.",
      mauer: "Ich finde plötzlich kleine Fehler.",
      sturm: "Mir fehlt das Kribbeln.",
    },
  },
  {
    question: "Welcher Satz könnte von dir sein?",
    answers: {
      kuemmern: "„Lass nur, ich mach das schon.“",
      warten: "„Nichts. Alles in Ordnung.“",
      mauer: "„Ich komme gut allein klar.“",
      sturm: "„Dann geh doch!“",
    },
  },
  {
    question: "Was tut dir am meisten weh?",
    answers: {
      kuemmern: "Dass keiner fragt, wie es mir geht.",
      warten: "Dass ich nicht wichtig genug bin.",
      mauer: "Dass mich jemand einengt.",
      sturm: "Dass ich dem anderen gleichgültig bin.",
    },
  },
  {
    question: "Was hast du schon öfter gehört?",
    answers: {
      kuemmern: "„Du denkst viel zu wenig an dich.“",
      warten: "„Warum hast du denn nichts gesagt?“",
      mauer: "„An dich kommt man nicht ran.“",
      sturm: "„Mit dir wird es nie langweilig.“",
    },
  },
];

/** Meiste Treffer gewinnt. Bei Gleichstand zählt die zuletzt gegebene Antwort. */
export function lovePatternFromAnswers(
  answers: readonly LovePatternKey[],
): LovePatternKey {
  const count = (key: LovePatternKey) => answers.filter((a) => a === key).length;
  const best = Math.max(...answers.map(count));
  return [...answers].reverse().find((key) => count(key) === best) ?? "warten";
}

/** Was jedes Zeichen in der Liebe braucht, und der Satz, der oft fehlt. */
export const LOVE_BY_SIGN: Record<ZodiacSign, { need: string; sentence: string }> = {
  Widder: {
    need: "Du brauchst jemanden, der mithält und dir auch mal widerspricht. Langeweile kühlt dich schneller ab als ein ehrlicher Streit.",
    sentence: "Ich war zu schnell. Erzähl mir deine Seite noch mal.",
  },
  Stier: {
    need: "Du brauchst Verlässlichkeit, die man spüren kann: eine Hand, ein gemeinsames Essen, ein Wort, das gilt.",
    sentence: "Ich halte gerade fest, weil ich Angst habe, dich zu verlieren.",
  },
  Zwillinge: {
    need: "Du brauchst Gespräche, bei denen du die Zeit vergisst. Wer dich zum Lachen bringt, hat halb gewonnen.",
    sentence: "Ich rede gerade viel, weil mir etwas wirklich nahegeht.",
  },
  Krebs: {
    need: "Du brauchst ein Zuhause in einem Menschen. Erst wenn du dich sicher fühlst, zeigst du, wie weich du bist.",
    sentence: "Das hat mir wehgetan, auch wenn ich gerade gelacht habe.",
  },
  Löwe: {
    need: "Du brauchst jemanden, der dich ansieht und stolz auf dich ist, auch an den Tagen, an denen du nicht glänzt.",
    sentence: "Sag mir bitte, was du an mir magst. Ich brauche das gerade.",
  },
  Jungfrau: {
    need: "Du brauchst jemanden, der sieht, wie viel du im Stillen tust. Ein ehrliches Danke bedeutet dir mehr als große Worte.",
    sentence: "Ich kritisiere, weil ich mir Sorgen mache. Eigentlich will ich dir nah sein.",
  },
  Waage: {
    need: "Du brauchst Frieden und Schönheit zu zweit. Und jemanden, der fragt, was du willst, und die Antwort abwartet.",
    sentence: "Mir ist es nicht egal. Ich möchte lieber …",
  },
  Skorpion: {
    need: "Du brauchst Vertrauen ohne Hintertür. Halbe Sachen spürst du, bevor sie jemand ausspricht.",
    sentence: "Ich prüfe dich gerade, weil du mir so wichtig bist.",
  },
  Schütze: {
    need: "Du brauchst Luft und jemanden, der mitkommt. Liebe ist für dich ein gemeinsamer Weg, kein Zaun.",
    sentence: "Ich will Freiheit. Und ich will sie mit dir.",
  },
  Steinbock: {
    need: "Du brauchst jemanden, der bleibt. Du zeigst Liebe durch Taten und wünschst dir, dass man sie erkennt.",
    sentence: "Ich kann es schlecht zeigen, aber du fehlst mir.",
  },
  Wassermann: {
    need: "Du brauchst Freundschaft in der Liebe. Wer dich ändern will, verliert dich. Wer dich lässt, bekommt alles.",
    sentence: "Ich brauche kurz Abstand. Weg will ich nicht.",
  },
  Fische: {
    need: "Du brauchst Zärtlichkeit und jemanden, der dich zurückholt, wenn du dich in den Gefühlen anderer verlierst.",
    sentence: "Ich weiß gerade nicht, ob das mein Gefühl ist oder deins.",
  },
};
