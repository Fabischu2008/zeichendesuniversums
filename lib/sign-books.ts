import { ZODIAC_SIGNS, type ZodiacSign } from "@/lib/astro/signs";
import { SIGN_SLUG } from "@/lib/year-2027";

/** Die zwölf Jahresbücher, eines je Sternzeichen. */
export const PRICE_SIGN_BOOK = 7.77;
export const SIGN_BOOK_PAGES = 37;

const ID_PREFIX = "p_book_sign_";

type SignBookText = {
  title: string;
  subtitle: string;
  intro: string;
  known: readonly string[];
};

const TEXTS: Record<ZodiacSign, SignBookText> = {
  Widder: {
    title: "Mut, der bleibt",
    subtitle: "Wie du 2027 zu Ende bringst, was du mit Feuer beginnst",
    intro: "Du bist oft schon losgelaufen, wenn andere noch überlegen. Das ist deine Gabe. Und manchmal ist es genau das, was dich müde macht: zehn Anfänge, drei Baustellen und das Gefühl, alles allein anschieben zu müssen.",
    known: ["Du sagst „Ich mach das schnell selbst“ und ärgerst dich danach, dass keiner hilft.", "Warten fühlt sich für dich an wie Stillstand.", "Du bist nach einem Streit schnell wieder gut. Die anderen sind es oft noch nicht."],
  },
  Stier: {
    title: "Fülle ohne schlechtes Gewissen",
    subtitle: "Wie du 2027 annimmst, was dir längst zusteht",
    intro: "Du bist für viele der ruhige Punkt. Du hältst durch, wo andere längst gegangen wären. Nur eines fällt dir schwer: selbst etwas zu nehmen, ohne vorher nachzurechnen, ob du es verdient hast.",
    known: ["Du bleibst manchmal zu lange, weil Gehen sich anfühlt wie Verlieren.", "Wenn dich jemand drängt, wirst du nicht schneller, sondern langsamer.", "Du gönnst anderen das gute Stück und nimmst selbst das andere."],
  },
  Zwillinge: {
    title: "Neustart mit klarem Kopf",
    subtitle: "Wie du 2027 aus tausend Ideen die eine richtige machst",
    intro: "In deinem Kopf ist immer etwas los. Du siehst Verbindungen, die andere übersehen, und findest für fast jeden den richtigen Ton. Abends aber laufen manchmal zwanzig Gedanken gleichzeitig, und keiner macht das Licht aus.",
    known: ["Du hast drei Nachrichten im Kopf beantwortet und keine davon abgeschickt.", "Du kannst zu fast allem etwas sagen, nur nicht immer dazu, wie es dir geht.", "Du entscheidest dich, und am nächsten Morgen klingt das Gegenteil auch vernünftig."],
  },
  Krebs: {
    title: "Heimkehr zu dir",
    subtitle: "Wie du 2027 für dich sorgst, ohne dich schuldig zu fühlen",
    intro: "Du spürst, wie es anderen geht, bevor sie den Mantel ausgezogen haben. Du merkst dir, was wehgetan hat, und du bist da. Nur wenn man dich fragt, was du brauchst, wird es still.",
    known: ["Du sagst „Ist schon gut“, und es ist nicht gut.", "Du denkst noch Jahre später an einen Satz, den der andere längst vergessen hat.", "Du kümmerst dich um alle und hoffst leise, dass es jemandem auffällt."],
  },
  Löwe: {
    title: "Rampenlicht ohne Rolle",
    subtitle: "Wie du 2027 gesehen wirst, ohne dich zu verbiegen",
    intro: "Wenn du einen Raum betrittst, wird es wärmer. Du machst Mut, bringst Menschen zum Lachen und hältst den Kopf oben, auch wenn dir nicht danach ist. Kaum jemand fragt, wer eigentlich dich trägt.",
    known: ["Ein Lob trägt dich den ganzen Tag. Ein kühler Blick auch.", "Du gibst großzügig und merkst dir still, wer nie etwas zurückgibt.", "Du sagst „Alles bestens“, weil du niemandem zur Last fallen willst."],
  },
  Jungfrau: {
    title: "Durchbruch trotz Zweifel",
    subtitle: "Wie du 2027 zeigst, was längst gut genug ist",
    intro: "Du siehst den Fehler, bevor er passiert. Auf dich ist Verlass, und meistens läuft es deshalb, weil du im Hintergrund mitgedacht hast. Nur mit dir selbst bist du strenger als mit jedem anderen.",
    known: ["Du bekommst zehn Komplimente und denkst abends an den einen Einwand.", "Du räumst auf, wenn es in dir unordentlich ist.", "„Mach ich schnell“ heißt bei dir: gründlich, zweimal und bis nach Mitternacht."],
  },
  Waage: {
    title: "Liebe, in der du vorkommst",
    subtitle: "Wie du 2027 Nein sagst und trotzdem geliebt wirst",
    intro: "Du merkst sofort, wenn im Raum etwas nicht stimmt, und bringst es wieder ins Lot. Menschen fühlen sich mit dir wohl. Nur manchmal weißt du am Ende des Tages, was alle wollten, außer dir selbst.",
    known: ["„Mir egal, such du aus“ stimmt fast nie.", "Du formulierst eine Nachricht dreimal um, damit sie niemanden stört.", "Du verstehst beide Seiten und stehst dann zwischen ihnen."],
  },
  Skorpion: {
    title: "Wiedergeburt nach dem Sturm",
    subtitle: "Wie du 2027 loslässt, was dich zu lange festhält",
    intro: "Du spürst, was hinter einem Satz liegt. Man kann dir wenig vormachen, und wer dein Vertrauen hat, der hat es ganz. Umso tiefer sitzt es, wenn jemand es bricht.",
    known: ["Du sagst „Schon vergessen“ und könntest den Tag noch genau beschreiben.", "Du merkst eine Lüge oft am Atem davor.", "Du zeigst Schwäche erst, wenn sie vorbei ist."],
  },
  Schütze: {
    title: "Freiheit mit Wurzeln",
    subtitle: "Wie du 2027 aufbrichst, ohne davonzulaufen",
    intro: "Du glaubst an das Gute, auch wenn gerade wenig dafür spricht. Du machst Dinge möglich, weil du sie dir vorstellen kannst. Und wenn es eng wird, spürst du dieses Ziehen: weg hier.",
    known: ["Du sagst Ja, weil es sich gut anhört, und merkst später, dass es drei Termine am selben Tag sind.", "Deine Ehrlichkeit kommt manchmal an, bevor du sie abgefedert hast.", "Ein gebuchtes Ticket kann dir eine ganze Woche retten."],
  },
  Steinbock: {
    title: "Ernte ohne Erschöpfung",
    subtitle: "Wie du 2027 erfolgreich bist und es endlich auch spürst",
    intro: "Auf dich kann man bauen. Du machst weiter, wenn andere aufgeben, und redest nicht viel darüber. Nur kommt nach jedem Gipfel sofort der nächste, und die Aussicht hast du selten genossen.",
    known: ["Du ruhst dich aus und denkst dabei an das, was liegen bleibt.", "Du sagst „Geht schon“, und alle glauben es.", "Lob ist dir unangenehm. Ausbleibendes Lob merkst du dir trotzdem."],
  },
  Wassermann: {
    title: "Befreiung ohne Erklärung",
    subtitle: "Wie du 2027 du selbst bist und trotzdem dazugehörst",
    intro: "Du denkst um die Ecke, wo andere der Straße folgen. Du stehst für Menschen ein, die keiner hört. Und mitten in der Gruppe hast du manchmal das Gefühl, hinter Glas zu stehen.",
    known: ["Du kannst stundenlang über Ideen reden und wechselst das Thema, wenn es um dich geht.", "Regeln ohne Sinn machen dich fast körperlich unruhig.", "Du brauchst Menschen und bist nach zwei Stunden froh, wieder allein zu sein."],
  },
  Fische: {
    title: "Vertrauen in deine leise Stimme",
    subtitle: "Wie du 2027 mitfühlst, ohne dich zu verlieren",
    intro: "Du spürst, was unausgesprochen bleibt. Du tröstest, ohne viele Worte, und siehst in Menschen das, was sie selbst vergessen haben. Manchmal weißt du nur nicht mehr, welches Gefühl eigentlich deins ist.",
    known: ["Du gehst gut gelaunt irgendwohin und kommst mit der Stimmung der anderen zurück.", "Du ahnst etwas, redest es dir aus und hattest am Ende recht.", "Du sagst „Kein Problem“, während innerlich eines entsteht."],
  },
};

export type SignBook = SignBookText & {
  id: string;
  sign: ZodiacSign;
  slug: string;
  /** Dateiname im privaten Blob-Speicher und beim Download. */
  file: string;
  href: string;
  cover: string;
  previews: readonly { src: string; alt: string; label: string }[];
};

function fileName(sign: ZodiacSign): string {
  return `${sign.replace("ö", "oe").replace("ü", "ue")}-2027.pdf`;
}

export const SIGN_BOOKS: readonly SignBook[] = ZODIAC_SIGNS.map((sign) => {
  const slug = SIGN_SLUG[sign];
  const img = (name: string) => `/images/sign-books/${slug}-${name}.jpg`;
  return {
    ...TEXTS[sign],
    id: `${ID_PREFIX}${slug}`,
    sign,
    slug,
    file: fileName(sign),
    href: `/buch/${slug}`,
    cover: img("cover"),
    previews: [
      { src: img("cover"), alt: `Titelseite des Buchs ${sign} 2027`, label: "Die Titelseite" },
      { src: img("kennst"), alt: `Buchseite: Fünf Dinge, die ${sign} kennt`, label: "Fünf Dinge, die du kennst" },
      { src: img("tage"), alt: `Buchseite: Wichtigste Tage 2027 für ${sign}`, label: "Deine wichtigsten Tage" },
    ],
  };
});

export function signBookBySign(sign: ZodiacSign): SignBook {
  return SIGN_BOOKS.find((b) => b.sign === sign)!;
}

export function signBookById(id: string | null | undefined): SignBook | null {
  if (!id) return null;
  return SIGN_BOOKS.find((b) => b.id === id) ?? null;
}
