import type { PlanetKey } from "@/lib/astro/profile";
import { ZODIAC_SIGNS, normalizeDegrees, type ZodiacSign } from "@/lib/astro/signs";

/**
 * Alle Texte stehen in der Reihenfolge Widder, Stier, Zwillinge, Krebs, Löwe, Jungfrau,
 * Waage, Skorpion, Schütze, Steinbock, Wassermann, Fische.
 *
 * Sonne, Mond und Aszendent haben je Zeichen drei Texte, einen pro Drittel des Zeichens
 * (Dekade, je 10 Grad). So lesen zwei Menschen mit demselben Zeichen oft Verschiedenes.
 */
export const DECAN_TEXTS: Record<"sun" | "moon" | "ascendant", readonly (readonly [string, string, string])[]> = {
  sun: [
    ["Du gehst los, während andere noch überlegen. Stillstand macht dich unruhig.", "Du hast ein großes Herz und viel Mut. Wer dir wichtig ist, für den kämpfst du.", "Du willst wissen, was hinter dem nächsten Hügel liegt. Ein Nein ist für dich oft erst der Anfang."],
    ["Du nimmst dir Zeit, und genau das ist deine Stärke. Was du aufbaust, das hält.", "Du hast einen Blick für das, was wirklich taugt. Halbe Sachen magst du nicht.", "Du gibst nicht auf, auch wenn es lange dauert. Auf dich kann man bauen."],
    ["Dein Kopf steht selten still. Du siehst Verbindungen, die anderen entgehen.", "Du findest mit fast jedem ein Thema. Menschen fühlen sich mit dir schnell wohl.", "In dir wohnen viele Ideen auf einmal. Du brauchst Abwechslung wie andere ihren Schlaf."],
    ["Du spürst, wie es anderen geht, bevor sie es sagen. Deine Fürsorge ist ein Geschenk.", "Unter deiner Schale liegt viel Gefühl. Wen du hineinlässt, den lässt du nicht mehr los.", "Du vergisst nicht, wer für dich da war. Erinnerungen tragen dich durchs Leben."],
    ["Wenn du einen Raum betrittst, wird es wärmer. Du musst dafür gar nichts tun.", "Du gibst gern und viel. Gesehen zu werden tut dir gut, und das darfst du dir erlauben.", "Du stehst zu dem, was du sagst. Klein machen lässt du dich nicht."],
    ["Du siehst, was fehlt, und kümmerst dich. Oft bemerkt keiner, wie viel du trägst.", "Du willst es gut machen und nicht nur irgendwie. Sei dabei so freundlich zu dir wie zu anderen.", "Du bringst Ordnung in das, was andere überfordert. Man fragt dich gern um Rat."],
    ["Du spürst sofort, wenn etwas im Raum nicht stimmt. Frieden ist dir viel wert.", "Du siehst immer beide Seiten. Das macht dich fair und manche Entscheidung schwer.", "Du hast ein Gespür für Schönes und für Menschen. Mit dir wird vieles leichter."],
    ["Oberfläche reicht dir nicht. Du willst wissen, was wirklich dahintersteckt.", "Du bist schon oft durch etwas hindurchgegangen und stärker herausgekommen.", "Du vertraust langsam, dann aber ganz. Deine Treue ist tief."],
    ["Du brauchst Weite, im Leben und im Kopf. Enge macht dich müde.", "Du sagst, was du denkst, und meinst es gut. Deine Zuversicht steckt an.", "Du suchst nach dem Sinn hinter den Dingen. Jede Erfahrung macht dich reicher."],
    ["Du hältst durch, wo andere aufgeben. Stark sein musst du trotzdem nicht immer.", "Du nimmst Verantwortung ernst. Hinter deiner Ruhe steckt mehr Gefühl, als viele ahnen.", "Du denkst in Jahren und nicht in Tagen. Deine beste Zeit kommt oft später als bei anderen."],
    ["Du denkst anders, und das ist gut so. Verbiegen lässt du dich nicht.", "Freiheit ist für dich wie Luft. Wer sie dir lässt, bekommt einen treuen Menschen.", "Du siehst heute schon, was andere erst morgen verstehen."],
    ["Du nimmst mehr wahr, als du erzählst. Deine Feinfühligkeit ist keine Schwäche.", "In deinem Inneren liegt eine ganze Welt. Du brauchst Zeit für dich, um sie zu hören.", "Du fühlst mit, auch bei Fremden. Vergiss dabei nicht, wo du selbst anfängst."],
  ],
  moon: [
    ["Deine Gefühle kommen schnell und ehrlich. Genauso schnell ist es wieder gut.", "Wenn dich etwas bewegt, musst du etwas tun. Abwarten fällt deinem Herzen schwer.", "Du brauchst das Gefühl, selbst entscheiden zu dürfen. Dann bist du ganz bei dir."],
    ["Dein Herz mag es ruhig und vertraut. Gutes Essen und eine Umarmung wirken bei dir Wunder.", "Du brauchst Zeit, um dich zu öffnen. Dann aber ist dein Gefühl tief und treu.", "Veränderungen gehen dir nah. Du fühlst dich wohl, wo du weißt, was bleibt."],
    ["Du musst über Gefühle reden, um sie zu verstehen. Schweigen macht dich unruhig.", "Deine Stimmung wechselt wie das Wetter. Ein gutes Gespräch bringt die Sonne zurück.", "Du denkst über deine Gefühle nach, statt in ihnen zu versinken. Manchmal darfst du einfach fühlen."],
    ["Du fühlst tief und vergisst wenig. Zu Hause ist für dich da, wo deine Menschen sind.", "Du sorgst für alle, bevor du an dich denkst. Auch du darfst dich anlehnen.", "Dein Gefühl täuscht dich selten. Du merkst sofort, wenn jemand nicht ehrlich ist."],
    ["Dein Herz ist groß und will geliebt werden. Ein ehrliches Lob trägt dich tagelang.", "Du zeigst Gefühle mit Wärme und Humor. Übersehen zu werden tut dir mehr weh, als du zugibst.", "Du freust dich gern laut und mit anderen. Geteiltes Glück ist für dich doppeltes Glück."],
    ["Du machst dir viele Gedanken, oft auch um andere. Abschalten ist für dich eine Kunst.", "Du zeigst Liebe, indem du hilfst. Bitte auch selbst einmal um Hilfe.", "Ordnung um dich herum beruhigt dein Herz. Kleine Gewohnheiten geben dir Halt."],
    ["Streit geht dir unter die Haut. Du fühlst dich erst wieder wohl, wenn es geklärt ist.", "Du fühlst dich zu zweit am stärksten. Frag dich ab und zu, was nur du gerade brauchst.", "Schöne Dinge heben deine Stimmung. Ein Strauß Blumen kann deinen Tag retten."],
    ["Du fühlst alles oder nichts. Dazwischen gibt es bei dir kaum etwas.", "Du behältst für dich, was dich wirklich bewegt. Wer es erfahren darf, hat dein Vertrauen.", "Verletzungen vergisst du nicht so leicht. Loslassen macht dich freier, als du denkst."],
    ["Dein Herz braucht Freiheit und Zuversicht. Du glaubst daran, dass es wieder gut wird.", "Wenn dir etwas zu eng wird, musst du raus. Schon ein kleiner Ausflug hilft dir.", "Du lachst dich durch schwere Zeiten. Manchmal darf auch die Traurigkeit da sein."],
    ["Du zeigst selten, wie es dir geht. Dabei fühlst du mehr, als andere merken.", "Du hast früh gelernt, stark zu sein. Du darfst dich auch einmal tragen lassen.", "Gefühle nimmst du ernst und still. Verlässlichkeit ist für dich die schönste Form der Liebe."],
    ["Du brauchst Abstand, um zu verstehen, was du fühlst. Danach bist du klar.", "Du fühlst dich wohl, wo du sein darfst, wie du bist. Freunde sind für dich Familie.", "Zu viel Drama macht dich müde. Du hilfst anderen mit einem kühlen, freundlichen Blick."],
    ["Du nimmst Stimmungen auf wie ein Schwamm. Stille hilft dir, sie wieder loszulassen.", "Musik, Wasser oder ein Traum erreichen dich tiefer als viele Worte.", "Dein Mitgefühl kennt kaum Grenzen. Du darfst welche ziehen und bleibst trotzdem liebevoll."],
  ],
  ascendant: [
    ["Man merkt sofort, dass du da bist. Du wirkst mutig und geradeheraus.", "Du gehst auf Menschen zu, statt zu warten. Das beeindruckt viele.", "Du wirkst, als wärst du schon auf dem Weg. Andere lassen sich davon mitziehen."],
    ["Du strahlst Ruhe aus. In deiner Nähe wird man automatisch langsamer.", "Du wirkst bodenständig und echt. Man glaubt dir, was du sagst.", "Andere halten dich für schwer aus der Ruhe zu bringen. Dein Stil fällt leise auf."],
    ["Mit dir kommt man sofort ins Gespräch. Du wirkst wach und jung im Kopf.", "Andere erleben dich als schlagfertig und neugierig. Langweilig wird es mit dir nie.", "Du hast viele Gesichter, und alle sind echt. Man lernt dich erst nach und nach kennen."],
    ["Du wirkst sanft und nahbar. Fremde erzählen dir oft ihre halbe Lebensgeschichte.", "Zuerst bist du vorsichtig. Wer geduldig ist, entdeckt einen sehr herzlichen Menschen.", "Man fühlt sich bei dir schnell wie zu Hause. Dein Blick verrät, was du fühlst."],
    ["Du fällst auf, auch wenn du es gar nicht willst. Deine Wärme zieht Menschen an.", "Du wirkst stolz und großzügig. Man merkt, dass du weißt, wer du bist.", "Dein Lachen bleibt in Erinnerung. Neben dir trauen sich auch andere mehr."],
    ["Du wirkst aufmerksam und überlegt. Dir entgeht so schnell nichts.", "Andere erleben dich als bescheiden und zuverlässig. Dein feiner Humor überrascht sie.", "Du wirkst gepflegt und klar. Man traut dir zu, dass du Dinge regelst."],
    ["Du wirkst freundlich und zugewandt. Man fühlt sich neben dir gleich gesehen.", "Du findest den richtigen Ton. Deshalb mögen dich Menschen, die sich untereinander nicht mögen.", "Du hast eine Ausstrahlung, die Räume weicher macht. Auch dein Geschmack fällt auf."],
    ["Dein Blick geht tief. Manche macht das neugierig, andere vorsichtig.", "Du sagst wenig und wirkst trotzdem stark. Man spürt, dass da mehr ist.", "Du umgibst dich mit einem kleinen Geheimnis. Genau das zieht Menschen an."],
    ["Du wirkst offen und fröhlich. Mit dir fühlt sich vieles nach Aufbruch an.", "Du sagst geradeheraus, was du denkst. Die meisten mögen genau das an dir.", "Man hört dir gern zu, denn du hast etwas zu erzählen. Du machst anderen Mut."],
    ["Du wirkst ernst und gefasst. Dein trockener Humor kommt erst später zum Vorschein.", "Man nimmt dich ernst, schon bevor du etwas sagst. Verantwortung landet oft bei dir.", "Du wirkst kühler, als du bist. Mit den Jahren wirst du immer lockerer."],
    ["Du wirkst anders als die anderen. Man merkt sich dich.", "Du bist freundlich zu allen und lässt dich doch nicht einordnen.", "Du überraschst Menschen gern. Schubladen passen dir einfach nicht."],
    ["Du wirkst verträumt und weich. In deiner Nähe fallen Masken.", "Deine Augen sagen mehr als deine Worte. Andere fühlen sich von dir verstanden.", "Du passt dich leicht an. Deshalb sieht jeder ein bisschen etwas anderes in dir."],
  ],
};

export const PLANET_TEXTS: Record<Exclude<PlanetKey, "sun" | "moon">, readonly string[]> = {
  mercury: [
    "Du denkst schnell und sagst es gleich. Lange Umwege im Gespräch sind nichts für dich.",
    "Du überlegst in Ruhe, bevor du sprichst. Was du einmal verstanden hast, das bleibt.",
    "Worte sind dein Spielplatz. Du lernst nebenbei und fragst gern nach.",
    "Du merkst dir, wie sich etwas angefühlt hat. Zwischen den Zeilen hörst du besonders gut.",
    "Du erzählst mit Herz und so, dass man zuhört. Deine Meinung hat Gewicht.",
    "Dir fallen Details auf, die andere übersehen. Deine Ratschläge sind praktisch und klar.",
    "Du wägst ab und formulierst mit Feingefühl. Harte Worte magst du nicht.",
    "Du fragst so lange, bis du die Wahrheit kennst. Man kann dir schwer etwas vormachen.",
    "Du siehst zuerst das große Ganze. Kleinkram überlässt du gern anderen.",
    "Du denkst klar und mit Plan. Was du sagst, hast du vorher geprüft.",
    "Deine Einfälle kommen wie Blitze. Du stellst infrage, was alle für normal halten.",
    "Du denkst in Bildern statt in Listen. Oft weißt du etwas, ohne erklären zu können, warum.",
  ],
  venus: [
    "Du verliebst dich schnell und zeigst es auch. Spielchen langweilen dich.",
    "Du liebst mit allen Sinnen. Nähe, Berührung und Treue sind dir wichtiger als große Worte.",
    "Du verliebst dich in kluge Gespräche. Wer dich zum Lachen bringt, hat schon halb gewonnen.",
    "Du liebst, indem du umsorgst. Du brauchst jemanden, bei dem du ganz weich sein darfst.",
    "Du liebst großzügig und mit Stolz. Du möchtest spüren, dass du etwas Besonderes bist.",
    "Deine Liebe steckt in kleinen Taten. Du merkst dir, wie der andere seinen Kaffee trinkt.",
    "Du suchst Augenhöhe und Zärtlichkeit. Romantik ist für dich kein Kitsch.",
    "Du liebst ganz oder gar nicht. Oberflächliche Nähe lässt dich kalt.",
    "Du brauchst in der Liebe Luft und Abenteuer. Am schönsten ist sie, wenn man zusammen wächst.",
    "Du öffnest dein Herz langsam. Dann aber meinst du es ernst und für lange.",
    "Für dich beginnt Liebe mit Freundschaft. Festhalten lässt du dich nicht, bleiben willst du von selbst.",
    "Du liebst ohne Rechnung. Achte darauf, dass auch etwas zu dir zurückkommt.",
  ],
  mars: [
    "Du packst an, ohne lange zu fragen. Dein Ärger kommt schnell und ist schnell vorbei.",
    "Du kommst langsam in Fahrt, bist dann aber nicht mehr aufzuhalten.",
    "Du kämpfst mit Worten und guten Ideen. Am liebsten machst du mehrere Dinge zugleich.",
    "Du kämpfst vor allem für die Menschen, die du liebst. Ärger schluckst du oft zu lange hinunter.",
    "Du gibst alles, wenn du mit dem Herzen dabei bist. Anerkennung lässt dich über dich hinauswachsen.",
    "Du arbeitest sorgfältig und Schritt für Schritt. Müßiggang fällt dir schwer.",
    "Du setzt dich für Gerechtigkeit ein. Für dich selbst darfst du öfter klar Nein sagen.",
    "Du gibst nicht auf, bis du dein Ziel erreicht hast. Deine Kraft zeigst du selten offen.",
    "Du brauchst ein Ziel, für das du brennst. Dann reißt du andere mit.",
    "Du teilst dir deine Kraft gut ein. Am Ende kommst du oft weiter als die Schnellen.",
    "Du gehst deinen eigenen Weg. Befehle bewirken bei dir das Gegenteil.",
    "Du folgst deinem Gefühl statt einem Plan. Druck von außen bremst dich nur.",
  ],
  jupiter: [
    "Glück hast du, wenn du den ersten Schritt machst. Trau dich, auch ohne Garantie.",
    "Glück wächst bei dir langsam. Geduld und Genuss bringen dir mehr als Eile.",
    "Türen öffnen sich dir durch Gespräche. Eine einzige Begegnung kann viel verändern.",
    "Du findest Glück bei Menschen, die dir vertraut sind. Was du gibst, kommt zurück.",
    "Zeig, was du kannst. Wenn du dich nicht versteckst, kommt das Glück von selbst.",
    "Glück steckt für dich in den kleinen Dingen. Gute Gewohnheiten zahlen sich für dich aus.",
    "Die richtigen Menschen an deiner Seite bringen dich weiter. Allein musst du es nicht schaffen.",
    "Nach jeder Krise beginnt für dich etwas Besseres. Du wächst, wenn du loslässt.",
    "Reisen, Lernen und neue Horizonte tun dir gut. Bleib neugierig.",
    "Dein Glück hat mit Ausdauer zu tun. Was du ernst nimmst, trägt Früchte.",
    "Glück findest du abseits der bekannten Wege. Deine ungewöhnlichen Ideen sind Gold wert.",
    "Vertrau deinem Bauchgefühl. Oft fügt sich etwas, wenn du nicht mehr daran zerrst.",
  ],
  saturn: [
    "Du lernst, für dich einzustehen, ohne gleich zu kämpfen. Dein Mut wächst mit den Jahren.",
    "Du lernst, dass Sicherheit in dir selbst beginnt. Dein Wert hängt nicht am Besitz.",
    "Du lernst, deinen Worten zu trauen. Was du zu sagen hast, zählt.",
    "Du lernst, Gefühle zu zeigen, ohne dich schutzlos zu fühlen.",
    "Du lernst, dich zu zeigen, auch ohne Applaus. Du bist längst gut genug.",
    "Du lernst, Fehler zu verzeihen, zuerst deine eigenen. Fertig ist besser als perfekt.",
    "Du lernst, Grenzen zu setzen und trotzdem in Verbindung zu bleiben.",
    "Du lernst zu vertrauen, auch wenn du nicht alles im Griff hast.",
    "Du lernst, an etwas zu glauben, das dich wirklich trägt. Freiheit braucht einen festen Boden.",
    "Du lernst, dass du dir Ruhe nicht verdienen musst. Vieles gelingt dir später und dann richtig.",
    "Du lernst, anders zu sein und trotzdem dazuzugehören.",
    "Du lernst, dich abzugrenzen. Mitgefühl gilt auch für dich selbst.",
  ],
  uranus: [
    "Dein Jahrgang will Neues wagen und wartet nicht auf Erlaubnis.",
    "Dein Jahrgang denkt neu über Geld, Besitz und Sicherheit nach.",
    "Dein Jahrgang verändert, wie Menschen miteinander reden und lernen.",
    "Dein Jahrgang findet eigene Formen für Familie und Zuhause.",
    "Dein Jahrgang möchte sich zeigen, ohne sich zu verstellen.",
    "Dein Jahrgang krempelt Arbeit und Alltag um. Was nicht mehr passt, wird verbessert.",
    "Dein Jahrgang hat die Liebe freier gedacht als die Generation davor.",
    "Dein Jahrgang spricht aus, was früher verschwiegen wurde.",
    "Dein Jahrgang sucht neue Antworten auf die großen Fragen.",
    "Dein Jahrgang rüttelt an alten Regeln und baut neue Strukturen.",
    "Dein Jahrgang ist seiner Zeit gern ein Stück voraus.",
    "Dein Jahrgang öffnet sich für das, was man nicht sehen kann.",
  ],
  neptune: [
    "Deine Generation träumt davon, ganz neu anzufangen.",
    "Deine Generation sehnt sich nach Natur und echten Werten.",
    "Deine Generation träumt von einer Welt, in der sich alle verstehen.",
    "Deine Generation sehnt sich nach Heimat und Geborgenheit.",
    "Deine Generation träumt von großen Gefühlen und großen Bühnen.",
    "Deine Generation möchte helfen und heilen.",
    "Deine Generation träumt von Frieden und von der großen Liebe.",
    "Deine Generation will hinter den Vorhang schauen. Geheimnisse ziehen sie an.",
    "Deine Generation träumt von Ferne, Freiheit und Sinn.",
    "Deine Generation wünscht sich etwas, das wirklich trägt.",
    "Deine Generation träumt von einer Welt, die alle miteinander verbindet.",
    "Deine Generation spürt, dass es mehr gibt als das Sichtbare.",
  ],
  pluto: [
    "Mit deiner Generation teilst du die Kraft, radikal neu zu beginnen.",
    "Mit deiner Generation teilst du die Frage, was wirklich Wert hat.",
    "Mit deiner Generation teilst du die Macht der Worte.",
    "Mit deiner Generation teilst du tiefe Wurzeln und den Mut, sie zu hinterfragen.",
    "Mit deiner Generation teilst du den starken Willen, etwas Eigenes zu schaffen.",
    "Mit deiner Generation teilst du die Kraft, Dinge gründlich zu verbessern.",
    "Mit deiner Generation teilst du den Wunsch, Beziehungen ehrlicher zu leben.",
    "Mit deiner Generation teilst du die Gabe, aus Krisen gestärkt hervorzugehen.",
    "Mit deiner Generation teilst du den Drang, alte Überzeugungen zu prüfen.",
    "Mit deiner Generation teilst du die Kraft, Altes abzubauen und Neues aufzubauen.",
    "Mit deiner Generation teilst du den Wunsch, die Gesellschaft zu verändern.",
    "Mit deiner Generation teilst du eine stille Kraft, die aus dem Loslassen kommt.",
  ],
};

/** Drei Lebensbereiche je Haus, mit Komma oder Leerzeichen am Anfang. */
const HOUSE_PLACES: readonly (readonly [string, string, string])[] = [
  [", wenn du neue Menschen triffst", ", wenn du einen Raum betrittst", " bei jedem Neuanfang"],
  [", wenn es um Geld und Sicherheit geht", ", wenn du dich fragst, was du dir wert bist", " bei allem, was du dir selbst aufgebaut hast"],
  [" in Gesprächen", ", wenn du etwas Neues lernst", " mit Geschwistern, Nachbarn und guten Bekannten"],
  [" zu Hause, wenn die Tür zu ist", " in deiner Familie", " bei Menschen, die dich schon lange kennen"],
  [", wenn du verliebt bist", ", wenn du etwas nur aus Freude tust", " beim Spielen und beim Lachen"],
  [" in deinem Alltag", " bei der Arbeit", " in deinen kleinen Gewohnheiten"],
  [" in deiner Partnerschaft", ", wenn dir jemand wirklich nahesteht", " dort, wo aus Ich ein Wir wird"],
  [", wenn du jemandem ganz vertraust", " in Zeiten, in denen sich vieles verändert", ", wenn du etwas loslassen musst"],
  [" auf Reisen", ", wenn du nach dem Sinn fragst", " bei allem, was deinen Horizont erweitert"],
  [" im Beruf", ", wenn du ein großes Ziel vor Augen hast", ", wenn du Verantwortung übernimmst"],
  [" im Kreis deiner Freunde", ", wenn du mit anderen an einer Sache arbeitest", " bei deinen Wünschen für die Zukunft"],
  [", wenn du allein bist", " in stillen Momenten und in deinen Träumen", ", wenn du endlich zur Ruhe kommst"],
];

/** Satzanfänge, die reihum wechseln, damit sich nichts wiederholt. */
const HOUSE_OPENERS = [
  "Das zeigt sich besonders",
  "Am stärksten spürst du das",
  "Deutlich wird das vor allem",
  "Besonders lebendig wird das",
  "Das begegnet dir oft",
  "Zum Tragen kommt das",
  "Du merkst es am ehesten",
] as const;

export function signIndex(sign: ZodiacSign): number {
  return ZODIAC_SIGNS.indexOf(sign);
}

/** Drittel des Zeichens: 0, 1 oder 2. */
export function decanOf(longitude: number): 0 | 1 | 2 {
  return Math.min(2, Math.floor((normalizeDegrees(longitude) % 30) / 10)) as 0 | 1 | 2;
}

/** Text zu Planet oder Aszendent; `longitude` wählt bei den Big 3 das passende Drittel. */
export function placementText(key: PlanetKey | "ascendant", sign: ZodiacSign, longitude?: number | null): string {
  const i = signIndex(sign);
  if (key === "sun" || key === "moon" || key === "ascendant") {
    return DECAN_TEXTS[key][i]![longitude == null ? 0 : decanOf(longitude)];
  }
  return PLANET_TEXTS[key][i]!;
}

/**
 * Liefert nacheinander Sätze zu den Häusern. Innerhalb eines Horoskops kommt kein
 * Satzanfang und kein Lebensbereich doppelt vor; ist alles verbraucht, bleibt der Satz weg.
 */
export function createHouseTexts() {
  const used = new Map<number, { start: number; count: number }>();
  let opener = 0;
  return (house: number, longitude: number): string => {
    // Startpunkt hängt vom ersten Planeten im Haus ab, danach der Reihe nach.
    const entry = used.get(house) ?? { start: decanOf(longitude), count: 0 };
    if (entry.count >= 3 || opener >= HOUSE_OPENERS.length) return "";
    const place = HOUSE_PLACES[house - 1]![(entry.start + entry.count) % 3];
    used.set(house, { ...entry, count: entry.count + 1 });
    return `${HOUSE_OPENERS[opener++]}${place}.`;
  };
}
