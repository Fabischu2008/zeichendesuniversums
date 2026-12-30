import type { ReactNode } from "react";
import { nightLabel } from "@/components/BirthDataForm";
import {
  formatPosterPrice,
  FRAME_LABEL,
  type PosterFrame,
  type PosterKind,
  type PosterVersion,
} from "@/lib/poster/versions";

const OPTIONS: Array<[PosterVersion, string, string]> = [
  ["datei", "Als Datei", "Sofort per E-Mail, zum Selbstausdrucken"],
  ["druck", "Als Poster", "Gedruckt und zu dir nach Hause geschickt"],
  ["rahmen", "Im Holzrahmen", "Fertig gerahmt, du musst es nur noch aufhängen"],
];

const FRAME_COLOR: Record<PosterFrame, string> = { schwarz: "#17141a", natur: "#c79a63" };

/** Drei Versionen zur Auswahl, dazu die Rahmenfarbe. */
export function PosterVersionChoice({
  kind,
  version,
  onVersion,
  frame,
  onFrame,
}: {
  kind: PosterKind;
  version: PosterVersion;
  onVersion: (version: PosterVersion) => void;
  frame: PosterFrame;
  onFrame: (frame: PosterFrame) => void;
}) {
  return (
    <fieldset>
      <legend className={nightLabel}>Wie möchtest du es haben?</legend>
      <div className="grid gap-3">
        {OPTIONS.map(([value, label, hint]) => (
          <label
            key={value}
            className={`relative flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-4 transition ${
              version === value ? "border-gold bg-gold/15" : "border-white/25 bg-night/60 hover:border-gold/60"
            }`}
          >
            <input
              type="radio"
              name="poster-version"
              checked={version === value}
              onChange={() => onVersion(value)}
              className="h-5 w-5 shrink-0 accent-[#f2c14e]"
            />
            <span className="min-w-0 flex-1">
              {value === "druck" ? (
                <span className="mb-1 inline-block rounded-full bg-gold px-3 py-0.5 text-xs font-bold text-night">
                  Unsere Empfehlung
                </span>
              ) : null}
              <span className="block text-lg font-semibold leading-6">{label}</span>
              <span className="block text-sm leading-5 text-white/75">{hint}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block text-lg font-bold text-gold">{formatPosterPrice(kind, value)}</span>
              {value === "datei" ? null : <span className="block text-xs text-white/75">inkl. Versand</span>}
            </span>
          </label>
        ))}
      </div>
      {version === "rahmen" ? (
        <div className="mt-4" role="radiogroup" aria-label="Rahmenfarbe">
          <p className="mb-2 text-base font-medium">Welche Rahmenfarbe?</p>
          <div className="grid grid-cols-2 gap-3">
            {(["schwarz", "natur"] as const).map((f) => (
              <label
                key={f}
                className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 py-2 ${
                  frame === f ? "border-gold bg-gold/15" : "border-white/25 bg-night/60"
                }`}
              >
                <input type="radio" name="poster-frame" checked={frame === f} onChange={() => onFrame(f)} className="sr-only" />
                <span
                  aria-hidden
                  className="h-7 w-7 shrink-0 rounded-md border border-white/50"
                  style={{ background: FRAME_COLOR[f] }}
                />
                <span className="text-base font-medium">{FRAME_LABEL[f]}</span>
              </label>
            ))}
          </div>
        </div>
      ) : null}
    </fieldset>
  );
}

/** Legt den gewählten Rahmen um die Vorschau. */
export function FramedPreview({
  version,
  frame,
  children,
}: {
  version: PosterVersion;
  frame: PosterFrame;
  children: ReactNode;
}) {
  // Läuft auf breiten Bildschirmen mit, damit man Rahmen und Text beim Auswählen sieht.
  const sticky = "md:sticky md:top-32";
  if (version !== "rahmen") return <div className={sticky}>{children}</div>;
  return (
    <div
      className={`rounded-[3px] p-[4%] ${sticky}`}
      style={{ background: FRAME_COLOR[frame], boxShadow: "inset 0 0 0 1px rgba(255,255,255,.28), 0 20px 40px rgba(0,0,0,.6)" }}
    >
      <div className="[&_svg]:rounded-none!">{children}</div>
    </div>
  );
}
