import { nightField, nightLabel } from "@/components/BirthDataForm";
import { POSTER_TEXT_MAX, type PosterTextMode } from "@/lib/poster/product";

const SOLO = {
  universe: "Dein Zeichen des Universums",
  universeHint: "Ein persönlicher Text, passend zu Sonne, Mond und Aszendent",
  ownHint: "Schön, wenn du das Poster verschenkst",
  ideas: [
    "Du bist mein Zeichen des Universums",
    "Für die beste Mama der Welt",
    "Für den besten Papa der Welt",
    "Für meinen Lieblingsmenschen",
    "Schön, dass es dich gibt",
  ],
};

const COUPLE: typeof SOLO = {
  universe: "Euer Zeichen des Universums",
  universeHint: "Ein persönlicher Text, passend zu euren beiden Himmeln",
  ownHint: "Eure eigenen Worte, zum Beispiel als Liebeserklärung",
  ideas: [
    "Du bist mein Zeichen des Universums",
    "Mit dir ist jeder Tag ein Zuhause",
    "Du und ich, bis zu den Sternen und zurück",
    "Ich würde dich immer wieder finden",
    "Danke für jeden Tag mit dir",
  ],
};

/** Auswahl, welcher Text unter dem Himmel steht. */
export function PosterTextChoice({
  mode,
  onMode,
  text,
  onText,
  couple = false,
}: {
  mode: PosterTextMode;
  onMode: (mode: PosterTextMode) => void;
  text: string;
  onText: (text: string) => void;
  couple?: boolean;
}) {
  const copy = couple ? COUPLE : SOLO;
  const options: Array<[PosterTextMode, string, string]> = [
    ["vorschlag", copy.universe, copy.universeHint],
    ["eigen", "Eigener Text", copy.ownHint],
    ["ohne", "Ohne Text", "Nur der Sternenhimmel"],
  ];
  return (
    <fieldset>
      <legend className={nightLabel}>Welcher Text soll darunter stehen?</legend>
      <div className="grid gap-2">
        {options.map(([value, label, hint]) => (
          <label
            key={value}
            className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition ${
              mode === value ? "border-gold bg-gold/15" : "border-white/25 bg-night/60 hover:border-gold/60"
            }`}
          >
            <input
              type="radio"
              name="poster-text"
              checked={mode === value}
              onChange={() => onMode(value)}
              className="h-5 w-5 shrink-0 accent-[#f2c14e]"
            />
            <span>
              <span className="block text-base font-semibold">{label}</span>
              <span className="block text-sm leading-5 text-white/75">{hint}</span>
            </span>
          </label>
        ))}
      </div>
      {mode === "eigen" ? (
        <div className="mt-4">
          <label className="block">
            <span className="mb-2 block text-base font-medium">Dein Text</span>
            <textarea
              value={text}
              onChange={(e) => onText(e.target.value)}
              maxLength={POSTER_TEXT_MAX}
              rows={3}
              placeholder="Schreib hier deine eigenen Worte"
              className={`${nightField} h-auto! py-3 leading-7`}
            />
          </label>
          <p className="mt-1 text-sm text-white/70">
            Noch {POSTER_TEXT_MAX - text.length} Zeichen. Emojis kann das Poster nicht zeigen.
          </p>
          <p className="mt-3 text-base font-medium">Keine Idee? Tippe einfach auf einen Vorschlag:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {copy.ideas.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => onText(idea)}
                className="min-h-11 rounded-full border border-gold/50 px-4 py-2 text-left text-base transition hover:bg-gold/15"
              >
                {idea}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </fieldset>
  );
}
