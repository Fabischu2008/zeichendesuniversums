import { ZODIAC_SIGNS, type ZodiacSign } from "@/lib/astro/signs";

export const YEAR_2027_PATH = "/2027";

/** URL-Namen ohne Umlaute, damit die Links auch in Direktnachrichten funktionieren. */
export const SIGN_SLUG: Record<ZodiacSign, string> = {
  Widder: "widder",
  Stier: "stier",
  Zwillinge: "zwillinge",
  Krebs: "krebs",
  Löwe: "loewe",
  Jungfrau: "jungfrau",
  Waage: "waage",
  Skorpion: "skorpion",
  Schütze: "schuetze",
  Steinbock: "steinbock",
  Wassermann: "wassermann",
  Fische: "fische",
};

export function signFromSlug(slug: string | null | undefined): ZodiacSign | null {
  if (!slug) return null;
  return ZODIAC_SIGNS.find((s) => SIGN_SLUG[s] === slug.toLowerCase()) ?? null;
}

export function year2027Href(sign: ZodiacSign) {
  return `${YEAR_2027_PATH}/${SIGN_SLUG[sign]}`;
}

export type SignYear = {
  /** Das eine Wort, das auch in den Videos genannt wird. */
  word: string;
  lead: string;
  body: string;
  /** Astronomischer Anlass, aus dem die Deutung abgeleitet ist. */
  sky: string;
  letGo: string;
  question: string;
  /** Termine in deutscher Zeit, berechnet mit astronomy-engine. */
  dates: readonly { date: string; label: string }[];
};

export const YEAR_2027: Record<ZodiacSign, SignYear> = {
  Widder: {
    word: "Mut",
    lead: "Nicht der laute Mut. Der, der bleibt.",
    body: "Du kennst den schnellen Start. 2027 fragt dich, was danach kommt. Dinge, die du wirklich willst, dürfen langsamer wachsen und dafür halten. Wer dich nur als Feuerwerk kennt, lernt dich dieses Jahr als Fundament kennen.",
    sky: "Saturn steht das ganze Jahr in deinem Zeichen. In der Astrologie steht er für Reife, Grenzen und Ausdauer.",
    letGo: "Den Drang, alles allein und sofort zu schaffen.",
    question: "Wofür würdest du auch dann noch losgehen, wenn niemand klatscht?",
    dates: [
      { date: "7. April, 01:51 Uhr", label: "Neumond in deinem Zeichen: neu anfangen" },
      { date: "15. Oktober, 15:47 Uhr", label: "Vollmond in deinem Zeichen: sehen, was gewachsen ist" },
    ],
  },
  Stier: {
    word: "Fülle",
    lead: "Fülle beginnt da, wo du aufhörst, dich kleinzurechnen.",
    body: "Du hast lange gegeben, gehalten und gewartet. 2027 darfst du ernten, ohne dich dafür zu entschuldigen. Es geht um Geld, Zeit und Zuneigung, vor allem aber um die Frage, was du dir selbst wert bist.",
    sky: "Ab dem 26. Juli wandert Jupiter durch die Jungfrau, ein Erdzeichen wie du. Das gilt in der Astrologie als unterstützender Winkel.",
    letGo: "Sicherheit, die sich längst wie Stillstand anfühlt.",
    question: "Was würdest du annehmen, wenn du glauben könntest, dass es dir zusteht?",
    dates: [
      { date: "6. Mai, 12:59 Uhr", label: "Neumond in deinem Zeichen: Wert neu festlegen" },
      { date: "14. November, 04:26 Uhr", label: "Vollmond in deinem Zeichen: ernten" },
    ],
  },
  Zwillinge: {
    word: "Neustart",
    lead: "Du wirst dieses Jahr jemand, den du noch nicht kennst.",
    body: "Alte Rollen passen nicht mehr, neue Gedanken kommen schneller als sonst. 2027 lädt dich ein, nicht zehn Türen offen zu halten, sondern durch eine zu gehen. Was heute verrückt klingt, kann im Herbst dein Alltag sein.",
    sky: "Uranus steht das ganze Jahr in deinem Zeichen. Er steht in der Astrologie für Umbruch, Freiheit und plötzliche Wendungen.",
    letGo: "Die Angst, dich festzulegen und dabei etwas zu verpassen.",
    question: "Welche Version von dir hast du nur für andere gespielt?",
    dates: [
      { date: "4. Juni, 21:40 Uhr", label: "Neumond in deinem Zeichen: die eine Tür wählen" },
      { date: "13. Dezember, 17:09 Uhr", label: "Vollmond in deinem Zeichen: Rückblick auf den Neustart" },
    ],
  },
  Krebs: {
    word: "Heimkehr",
    lead: "Du kommst an. Bei dir.",
    body: "Du warst für viele der sichere Ort. 2027 fragt, wo deiner ist. Das kann ein Zuhause sein, ein Mensch oder einfach ein Abend, an dem du niemanden retten musst. Heimkehr heißt nicht zurück, sondern endlich hinein.",
    sky: "Im Juli zieht Venus durch dein Zeichen, kurz nach deinem Neumond am 4. Juli. Sie steht in der Astrologie für Liebe und Wohlgefühl.",
    letGo: "Verantwortung für Gefühle, die nicht deine sind.",
    question: "Bei wem musst du dich nicht erklären?",
    dates: [
      { date: "4. Juli, 05:02 Uhr", label: "Neumond in deinem Zeichen: einen sicheren Ort schaffen" },
      { date: "3. bis 27. Juli", label: "Venus in deinem Zeichen: Nähe zulassen" },
    ],
  },
  Löwe: {
    word: "Rampenlicht",
    lead: "2027 schaut der Himmel in deine Richtung.",
    body: "Du musst dieses Jahr nicht lauter werden, nur sichtbarer. Zeig, was du kannst, auch wenn es noch nicht perfekt ist. Um den Sommer herum kann sich etwas drehen: Eine alte Rolle endet, eine echtere beginnt.",
    sky: "Jupiter steht bis zum 26. Juli in deinem Zeichen. Am 2. August folgt eine totale Sonnenfinsternis im Löwen.",
    letGo: "Anerkennung von Menschen, die gar nicht hinsehen.",
    question: "Was würdest du zeigen, wenn du sicher wärst, dass du genügst?",
    dates: [
      { date: "22. Januar, 13:17 Uhr", label: "Vollmond in deinem Zeichen: erste Klarheit" },
      { date: "2. August, 12:05 Uhr", label: "Neumond und totale Sonnenfinsternis in deinem Zeichen: Neubeginn" },
    ],
  },
  Jungfrau: {
    word: "Durchbruch",
    lead: "Was du still vorbereitet hast, wird 2027 sichtbar.",
    body: "Du hast geprüft, verbessert und noch einmal geprüft. Jetzt darf es raus. Die erste Jahreshälfte sortiert, die zweite öffnet. Dein Durchbruch hängt nicht daran, fehlerfrei zu sein, sondern anzufangen, bevor du dich bereit fühlst.",
    sky: "Am 26. Juli wechselt Jupiter in dein Zeichen. Er steht in der Astrologie für Wachstum und kommt nur etwa alle zwölf Jahre vorbei.",
    letGo: "Den Satz „Ich bin noch nicht so weit“.",
    question: "Was liegt seit Monaten fertig in deiner Schublade?",
    dates: [
      { date: "21. Februar, 00:24 Uhr", label: "Vollmond in deinem Zeichen: aussortieren" },
      { date: "26. Juli", label: "Jupiter wechselt in dein Zeichen: jetzt zeigen" },
      { date: "31. August, 19:41 Uhr", label: "Neumond in deinem Zeichen: starten" },
    ],
  },
  Waage: {
    word: "Liebe",
    lead: "Eine Liebe, für die du dich nicht verbiegen musst.",
    body: "Du spürst sofort, was andere brauchen. 2027 dreht die Frage um. Es geht um Verbindungen, in denen auch du vorkommst, mit Ecken, Wünschen und einem klaren Nein. Ob neu, wiedergefunden oder zu dir selbst.",
    sky: "Venus, dein Planet, steht vom 14. September bis 8. Oktober in deinem Zeichen. Mitten darin liegt dein Neumond.",
    letGo: "Harmonie, die nur funktioniert, weil du schweigst.",
    question: "Was hast du aus Liebe zu lange nicht gesagt?",
    dates: [
      { date: "22. März, 11:44 Uhr", label: "Vollmond in deinem Zeichen: ehrlich hinschauen" },
      { date: "30. September, 04:36 Uhr", label: "Neumond in deinem Zeichen: Liebe neu beginnen" },
    ],
  },
  Skorpion: {
    word: "Wiedergeburt",
    lead: "Etwas in dir geht zu Ende. Und du atmest auf.",
    body: "Du trägst manches schon so lange, dass es sich wie ein Teil von dir anfühlt. 2027 darfst du es ablegen. Nicht aus Schwäche, sondern weil du es nicht mehr brauchst. Danach kommt eine Leichtigkeit, die dir selbst neu ist.",
    sky: "Du bekommst 2027 gleich zwei Vollmonde in deinem Zeichen, im April und im Mai. Vollmonde stehen in der Astrologie für Abschluss und Loslassen.",
    letGo: "Die Geschichte, in der du verletzt wurdest, als einzige Wahrheit über dich.",
    question: "Wer wärst du ohne diesen alten Schmerz?",
    dates: [
      { date: "21. April, 00:27 Uhr", label: "Erster Vollmond in deinem Zeichen: loslassen" },
      { date: "20. Mai, 12:59 Uhr", label: "Zweiter Vollmond in deinem Zeichen: abschließen" },
      { date: "29. Oktober, 15:37 Uhr", label: "Neumond in deinem Zeichen: neu beginnen" },
    ],
  },
  Schütze: {
    word: "Freiheit",
    lead: "Freiheit ist 2027 kein Ort. Sie ist eine Entscheidung.",
    body: "Du suchst Weite, manchmal auch, um nicht hinsehen zu müssen. Dieses Jahr findest du beides: einen neuen Horizont und einen Grund, wiederzukommen. Eine Reise, eine Idee oder ein Mensch kann deinen Blick groß machen.",
    sky: "Jupiter, dein Planet, steht bis zum 26. Juli im Löwen, einem Feuerzeichen wie du. Das gilt in der Astrologie als leichter, tragender Winkel.",
    letGo: "Die Flucht nach vorn, wenn es eng wird.",
    question: "Wovon willst du frei sein, und wofür?",
    dates: [
      { date: "19. Juni, 02:45 Uhr", label: "Vollmond in deinem Zeichen: Ballast abwerfen" },
      { date: "28. November, 04:24 Uhr", label: "Neumond in deinem Zeichen: neuer Horizont" },
    ],
  },
  Steinbock: {
    word: "Ernte",
    lead: "Du hast lange genug gesät.",
    body: "Du bist den Weg gegangen, als keiner zugesehen hat. 2027 darfst du oben kurz stehen bleiben. Erfolg fühlt sich erst dann nach etwas an, wenn du ihn auch annimmst. Gönn dir, was du anderen längst gegönnt hättest.",
    sky: "Der erste und der letzte Neumond des Jahres liegen beide in deinem Zeichen. Dein Jahr hat einen klaren Anfang und einen klaren Abschluss.",
    letGo: "Den Glauben, dass Ruhe verdient werden muss.",
    question: "Worauf bist du stolz, ohne es je gesagt zu haben?",
    dates: [
      { date: "7. Januar, 21:25 Uhr", label: "Neumond in deinem Zeichen: Absicht setzen" },
      { date: "18. Juli, 17:45 Uhr", label: "Vollmond in deinem Zeichen: Halbzeit, erste Ernte" },
      { date: "27. Dezember, 21:12 Uhr", label: "Neumond in deinem Zeichen: der Kreis schließt sich" },
    ],
  },
  Wassermann: {
    word: "Befreiung",
    lead: "Du passt nicht hinein. Genau das ist der Punkt.",
    body: "Du hast versucht, dich anzupassen, und es hat dich Kraft gekostet. 2027 zeigt sich, was wirklich zu dir gehört. Manche Verbindung löst sich, dafür kommen Menschen, bei denen du nichts mehr erklären musst.",
    sky: "Pluto steht das ganze Jahr in deinem Zeichen, und am 6. Februar gibt es dort eine ringförmige Sonnenfinsternis. Beides steht in der Astrologie für tiefen Wandel.",
    letGo: "Erwartungen, denen du nie zugestimmt hast.",
    question: "Welche Regel befolgst du, obwohl du nicht an sie glaubst?",
    dates: [
      { date: "6. Februar, 16:56 Uhr", label: "Neumond und Sonnenfinsternis in deinem Zeichen: Befreiung beginnt" },
      { date: "17. August, 09:29 Uhr", label: "Vollmond in deinem Zeichen: sehen, was sich gelöst hat" },
    ],
  },
  Fische: {
    word: "Vertrauen",
    lead: "Dein Gefühl hatte öfter recht, als du zugibst.",
    body: "Hinter dir liegen Jahre, in denen vieles unklar oder schwer war. 2027 wird der Boden fester. Du darfst deiner leisen Stimme wieder glauben und Hilfe annehmen, ohne dich klein zu fühlen.",
    sky: "Saturn und Neptun haben dein Zeichen Anfang 2026 verlassen. 2027 ist damit das erste volle Jahr ohne die beiden schweren Gäste.",
    letGo: "Schuld für Dinge, die du nie in der Hand hattest.",
    question: "Was weißt du längst, traust dich aber nicht zu glauben?",
    dates: [
      { date: "8. März, 10:30 Uhr", label: "Neumond in deinem Zeichen: wieder vertrauen" },
      { date: "16. September, 01:04 Uhr", label: "Vollmond in deinem Zeichen: Gefühl bestätigt sich" },
    ],
  },
};
