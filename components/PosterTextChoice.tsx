import { nightField, nightLabel } from "@/components/BirthDataForm";
import { POSTER_TEXT_MAX, type PosterTextMode } from "@/lib/poster/product";

const OPTIONS: Array<[PosterTextMode, string]> = [
  ["vorschlag", "Was der Himmel erzählt"],
  ["eigen", "Eigener Text"],
  ["ohne", "Ohne Text"],
];

/** Auswahl, welcher Text unter dem Himmel steht. */
export function PosterTextChoice({
  mode,
  onMode,
  text,
  onText,
  placeholder = "z. B. Für die beste Mama der Welt",
}: {
  mode: PosterTextMode;
  onMode: (mode: PosterTextMode) => void;
  text: string;
  onText: (text: string) => void;
  placeholder?: string;
}) {
  return (
    <fieldset>
      <legend className={nightLabel}>Was soll darunter stehen?</legend>
      <div className="grid gap-2">
        {OPTIONS.map(([value, label]) => (
          <label
            key={value}
            className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 text-base transition ${
              mode === value ? "border-gold bg-gold/15 font-semibold" : "border-white/25 bg-night/60 hover:border-gold/60"
            }`}
          >
            <input
              type="radio"
              name="poster-text"
              checked={mode === value}
              onChange={() => onMode(value)}
              className="h-5 w-5 shrink-0 accent-[#f2c14e]"
            />
            {label}
          </label>
        ))}
      </div>
      {mode === "eigen" ? (
        <label className="mt-3 block">
          <span className="sr-only">Dein eigener Text</span>
          <textarea
            value={text}
            onChange={(e) => onText(e.target.value)}
            maxLength={POSTER_TEXT_MAX}
            rows={3}
            placeholder={placeholder}
            className={`${nightField} h-auto! py-3 leading-7`}
          />
          <span className="mt-1 block text-sm text-white/70">
            Noch {POSTER_TEXT_MAX - text.length} Zeichen. Emojis kann das Poster nicht zeigen.
          </span>
        </label>
      ) : null}
    </fieldset>
  );
}
