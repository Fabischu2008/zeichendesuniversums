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
    body: "Anfangen kannst du gut. 2027 geht es darum, dranzubleiben. Was dir wirklich wichtig ist, darf langsam wachsen, dann hält es auch. Dieses Jahr merken die Menschen um dich herum, wie verlässlich du bist.",
    sky: "Der Planet Saturn steht das ganze Jahr in deinem Zeichen. In der Astrologie steht er für Geduld, Grenzen und Ausdauer.",
    letGo: "Das Gefühl, alles allein und sofort schaffen zu müssen.",
    question: "Was würdest du auch dann tun, wenn dich niemand dafür lobt?",
    dates: [
      { date: "7. April, 01:51 Uhr", label: "Neumond in deinem Zeichen: ein guter Tag, um neu anzufangen" },
      { date: "15. Oktober, 15:47 Uhr", label: "Vollmond in deinem Zeichen: Schau, was du schon geschafft hast" },
    ],
  },
  Stier: {
    word: "Fülle",
    lead: "Du darfst mehr vom Leben erwarten.",
    body: "Du hast lange gegeben und geduldig gewartet. 2027 darfst du auch mal nehmen, ohne schlechtes Gewissen. Es geht um Geld, Zeit und Zuneigung. Vor allem aber darum, dass du dir selbst etwas wert bist.",
    sky: "Ab dem 26. Juli steht der Planet Jupiter in der Jungfrau, einem Erdzeichen wie du. In der Astrologie steht er für Glück und Wachstum, und das gilt als gutes Zeichen für dich.",
    letGo: "Gewohnheiten, die dir nur noch Sicherheit geben, aber keine Freude.",
    question: "Was würdest du dir gönnen, wenn du kein schlechtes Gewissen hättest?",
    dates: [
      { date: "6. Mai, 12:59 Uhr", label: "Neumond in deinem Zeichen: Überleg dir, was du wirklich verdienst" },
      { date: "14. November, 04:26 Uhr", label: "Vollmond in deinem Zeichen: Genieß, was du erreicht hast" },
    ],
  },
  Zwillinge: {
    word: "Neustart",
    lead: "2027 wirst du dich selbst überraschen.",
    body: "Manches, was früher zu dir gepasst hat, passt nicht mehr. Dafür kommen neue Ideen, schneller als sonst. Du musst nicht alles gleichzeitig machen. Entscheide dich für eine Sache. Was heute noch verrückt klingt, kann im Herbst schon dein Alltag sein.",
    sky: "Der Planet Uranus steht das ganze Jahr in deinem Zeichen. In der Astrologie steht er für Freiheit und plötzliche Veränderungen.",
    letGo: "Die Angst, etwas zu verpassen, wenn du dich entscheidest.",
    question: "Wo spielst du anderen etwas vor, obwohl du ganz anders bist?",
    dates: [
      { date: "4. Juni, 21:40 Uhr", label: "Neumond in deinem Zeichen: Entscheide dich für eine Sache" },
      { date: "13. Dezember, 17:09 Uhr", label: "Vollmond in deinem Zeichen: Schau zurück, was sich verändert hat" },
    ],
  },
  Krebs: {
    word: "Heimkehr",
    lead: "Du kommst an. Bei dir.",
    body: "Du warst immer für die anderen da. 2027 darfst du dich fragen, wer für dich da ist. Dein Zuhause kann ein Ort sein, ein Mensch oder einfach ein ruhiger Abend, an dem niemand etwas von dir braucht.",
    sky: "Im Juli zieht der Planet Venus durch dein Zeichen. In der Astrologie steht er für Liebe und Wohlgefühl. Am 4. Juli ist außerdem Neumond in deinem Zeichen.",
    letGo: "Das Gefühl, für die Stimmung aller anderen verantwortlich zu sein.",
    question: "Bei wem kannst du einfach so sein, wie du bist?",
    dates: [
      { date: "4. Juli, 05:02 Uhr", label: "Neumond in deinem Zeichen: Nimm dir Zeit für dich und dein Zuhause" },
      { date: "3. bis 27. Juli", label: "Venus in deinem Zeichen: eine gute Zeit für Liebe und Nähe" },
    ],
  },
  Löwe: {
    word: "Rampenlicht",
    lead: "2027 darfst du dich zeigen.",
    body: "Du musst nicht lauter werden, damit man dich sieht. Zeig, was du kannst, auch wenn es noch nicht perfekt ist. Im Sommer kann sich etwas verändern: Du hörst auf, es allen recht zu machen, und bist mehr du selbst.",
    sky: "Der Planet Jupiter steht bis zum 26. Juli in deinem Zeichen. In der Astrologie steht er für Glück und Wachstum. Am 2. August gibt es eine totale Sonnenfinsternis im Zeichen Löwe.",
    letGo: "Den Wunsch, Menschen zu gefallen, die dich gar nicht sehen.",
    question: "Was würdest du zeigen, wenn du keine Angst vor der Meinung anderer hättest?",
    dates: [
      { date: "22. Januar, 13:17 Uhr", label: "Vollmond in deinem Zeichen: Du siehst klarer, was du willst" },
      { date: "2. August, 12:05 Uhr", label: "Neumond und totale Sonnenfinsternis in deinem Zeichen: ein starker Tag für einen Neuanfang" },
    ],
  },
  Jungfrau: {
    word: "Durchbruch",
    lead: "Was du still vorbereitet hast, wird 2027 sichtbar.",
    body: "Du hast lange überlegt, geprüft und verbessert. Jetzt darfst du loslegen. In der ersten Jahreshälfte räumst du auf, in der zweiten geht es richtig voran. Es muss nicht perfekt sein. Fang an, auch wenn du dich noch nicht bereit fühlst.",
    sky: "Am 26. Juli wechselt der Planet Jupiter in dein Zeichen. In der Astrologie steht er für Glück und Wachstum. Zu dir kommt er nur etwa alle zwölf Jahre.",
    letGo: "Den Satz „Ich bin noch nicht so weit“.",
    question: "Was schiebst du schon lange vor dir her, obwohl du es längst kannst?",
    dates: [
      { date: "21. Februar, 00:24 Uhr", label: "Vollmond in deinem Zeichen: Trenn dich von dem, was du nicht mehr brauchst" },
      { date: "26. Juli", label: "Jupiter wechselt in dein Zeichen: Jetzt darfst du dich zeigen" },
      { date: "31. August, 19:41 Uhr", label: "Neumond in deinem Zeichen: ein guter Tag, um loszulegen" },
    ],
  },
  Waage: {
    word: "Liebe",
    lead: "Eine Liebe, für die du dich nicht verbiegen musst.",
    body: "Du merkst sofort, was andere brauchen. 2027 geht es endlich auch um dich. Du darfst sagen, was du dir wünschst, und auch mal Nein sagen. Wer dich wirklich liebt, bleibt trotzdem. Das gilt für eine neue Liebe genauso wie für eine, die schon lange hält.",
    sky: "Venus, der Planet der Liebe, gehört in der Astrologie zu dir. Vom 14. September bis 8. Oktober steht sie in deinem Zeichen. In dieser Zeit ist auch Neumond in der Waage.",
    letGo: "Frieden, den es nur gibt, weil du nichts sagst.",
    question: "Was wolltest du einem geliebten Menschen schon lange sagen?",
    dates: [
      { date: "22. März, 11:44 Uhr", label: "Vollmond in deinem Zeichen: Sei ehrlich zu dir, was dir guttut" },
      { date: "30. September, 04:36 Uhr", label: "Neumond in deinem Zeichen: ein guter Tag für einen Neuanfang in der Liebe" },
    ],
  },
  Skorpion: {
    word: "Wiedergeburt",
    lead: "Etwas geht zu Ende. Und du atmest auf.",
    body: "Manches trägst du schon sehr lange mit dir herum. 2027 darfst du es loslassen. Das ist keine Schwäche. Du brauchst es einfach nicht mehr. Danach wird vieles leichter, als du es heute glaubst.",
    sky: "2027 gibt es gleich zwei Vollmonde in deinem Zeichen, im April und im Mai. In der Astrologie steht der Vollmond für Loslassen und Abschließen.",
    letGo: "Den Gedanken, dass dich eine alte Verletzung für immer bestimmt.",
    question: "Wie würdest du leben, wenn der alte Schmerz weg wäre?",
    dates: [
      { date: "21. April, 00:27 Uhr", label: "Erster Vollmond in deinem Zeichen: ein guter Tag, um loszulassen" },
      { date: "20. Mai, 12:59 Uhr", label: "Zweiter Vollmond in deinem Zeichen: Schließ mit etwas Altem ab" },
      { date: "29. Oktober, 15:37 Uhr", label: "Neumond in deinem Zeichen: ein guter Tag, um neu anzufangen" },
    ],
  },
  Schütze: {
    word: "Freiheit",
    lead: "Freiheit beginnt mit einer Entscheidung.",
    body: "Du willst immer weiter und Neues erleben. Manchmal läufst du damit auch vor etwas weg. 2027 findest du beides: etwas Neues, das dich begeistert, und einen Grund, gern nach Hause zu kommen. Das kann eine Reise sein, eine Idee oder ein Mensch.",
    sky: "Jupiter gehört in der Astrologie zu dir und steht für Glück und Wachstum. Bis zum 26. Juli steht er im Löwen, einem Feuerzeichen wie du. Das gilt als gutes Zeichen.",
    letGo: "Die Gewohnheit wegzulaufen, wenn es schwierig wird.",
    question: "Wovon möchtest du frei sein? Und was würdest du dann tun?",
    dates: [
      { date: "19. Juni, 02:45 Uhr", label: "Vollmond in deinem Zeichen: Lass los, was dich belastet" },
      { date: "28. November, 04:24 Uhr", label: "Neumond in deinem Zeichen: ein guter Tag für neue Pläne" },
    ],
  },
  Steinbock: {
    word: "Ernte",
    lead: "Du hast lange genug gearbeitet. Jetzt kommt etwas zurück.",
    body: "Du hast viel geleistet, auch wenn es kaum jemand gesehen hat. 2027 darfst du stehen bleiben und stolz auf dich sein. Gönn dir endlich das, was du anderen schon lange gönnst.",
    sky: "Der erste und der letzte Neumond des Jahres sind beide in deinem Zeichen. In der Astrologie steht der Neumond für einen neuen Anfang.",
    letGo: "Den Gedanken, dass du dir Ruhe erst verdienen musst.",
    question: "Worauf bist du stolz, hast es aber noch nie gesagt?",
    dates: [
      { date: "7. Januar, 21:25 Uhr", label: "Neumond in deinem Zeichen: Nimm dir etwas vor, das dir wichtig ist" },
      { date: "18. Juli, 17:45 Uhr", label: "Vollmond in deinem Zeichen: Schau, was du schon geschafft hast" },
      { date: "27. Dezember, 21:12 Uhr", label: "Neumond in deinem Zeichen: Schließ das Jahr in Ruhe ab" },
    ],
  },
  Wassermann: {
    word: "Befreiung",
    lead: "Du musst nicht so sein wie alle anderen.",
    body: "Du hast versucht, dich anzupassen, und das hat dich viel Kraft gekostet. 2027 merkst du, was wirklich zu dir passt. Vielleicht trennst du dich von manchen Menschen. Dafür kommen andere, bei denen du einfach du selbst sein kannst.",
    sky: "Der Planet Pluto steht das ganze Jahr in deinem Zeichen. Am 6. Februar gibt es dort auch eine Sonnenfinsternis. Beides steht in der Astrologie für große Veränderungen.",
    letGo: "Erwartungen von anderen, die du nie erfüllen wolltest.",
    question: "Was machst du nur, weil andere es von dir erwarten?",
    dates: [
      { date: "6. Februar, 16:56 Uhr", label: "Neumond und Sonnenfinsternis in deinem Zeichen: ein starker Tag für einen Neuanfang" },
      { date: "17. August, 09:29 Uhr", label: "Vollmond in deinem Zeichen: Schau, was leichter geworden ist" },
    ],
  },
  Fische: {
    word: "Vertrauen",
    lead: "Dein Gefühl hatte öfter recht, als du denkst.",
    body: "Hinter dir liegen Jahre, in denen vieles schwer oder unklar war. 2027 fühlst du dich wieder sicherer. Du darfst deinem Bauchgefühl vertrauen. Und du darfst Hilfe annehmen, ohne dich dafür zu schämen.",
    sky: "Die Planeten Saturn und Neptun haben dein Zeichen Anfang 2026 verlassen. In der Astrologie gelten sie als anstrengend. 2027 ist das erste ganze Jahr ohne die beiden.",
    letGo: "Schuldgefühle für Dinge, für die du nichts kannst.",
    question: "Was spürst du schon lange, traust dich aber nicht, es zu glauben?",
    dates: [
      { date: "8. März, 10:30 Uhr", label: "Neumond in deinem Zeichen: Hör wieder auf dein Bauchgefühl" },
      { date: "16. September, 01:04 Uhr", label: "Vollmond in deinem Zeichen: Du merkst, dass dein Gefühl richtig war" },
    ],
  },
};
