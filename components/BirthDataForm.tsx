"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { DateField } from "@/components/DateField";
import { btnPrimary } from "@/lib/ui";

export const nightField =
  "box-border h-14 w-full min-w-0 max-w-full appearance-none rounded-2xl border-2 border-transparent bg-white px-4 text-lg text-black outline-none placeholder:text-black/45 focus:border-gold";
export const nightLabel = "mb-2 block text-base font-semibold text-gold";

type Option = { id: string; label: string };

/** Sternenhimmel als Hintergrund für eine dunkle Fläche (`relative isolate overflow-hidden`). */
export function StarBackdrop() {
  return (
    <>
      <Image
        src="/images/sternenhimmel.jpg"
        alt=""
        fill
        sizes="(max-width: 896px) 100vw, 896px"
        className="-z-20 object-cover"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-night/55 via-night/80 to-night" />
    </>
  );
}

/** Ortssuche mit Vorschlägen auf dunkler Fläche. */
export function PlaceField<P extends Option>({
  label,
  query,
  onQuery,
  place,
  places,
  onPlace,
  placesLoading,
  placesError,
}: {
  label: string;
  query: string;
  onQuery: (value: string) => void;
  place: P | null;
  places: P[];
  onPlace: (place: P) => void;
  placesLoading: boolean;
  placesError: string | null;
}) {
  return (
    <div>
      <label className="block min-w-0">
        <span className={nightLabel}>{label}</span>
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          autoComplete="off"
          placeholder="z. B. Berlin"
          className={nightField}
        />
      </label>
      <div aria-live="polite">
        {placesError ? <p className="mt-3 text-base text-red-300">{placesError}</p> : null}
        {placesLoading ? <p className="mt-3 text-base text-lilac">Suche Orte…</p> : null}
        {place ? (
          <p className="mt-3 text-base text-white/90">
            <span aria-hidden className="mr-2 text-gold">✓</span>
            {place.label}
          </p>
        ) : null}
      </div>
      {!place && places.length > 0 ? (
        <div className="mt-3 grid gap-2">
          {places.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onPlace(p)}
              className="min-h-12 break-words rounded-2xl border border-gold/40 bg-night-soft px-4 py-3 text-left text-base outline-none transition hover:border-gold focus-visible:ring-2 focus-visible:ring-gold/70"
            >
              {p.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** Geburtsdaten-Formular im Nachthimmel-Stil, gemeinsam für alle Horoskop-Seiten. */
export function BirthDataForm<P extends Option>({
  id,
  dateInputId,
  title,
  intro,
  birthdate,
  onBirthdate,
  birthtime,
  onBirthtime,
  noTime = false,
  onNoTime,
  query,
  onQuery,
  place,
  places,
  onPlace,
  placesLoading,
  placesError,
  canSubmit,
  loading,
  onSubmit,
  onReset,
  footer,
  submitLabel = "Mein Horoskop berechnen",
}: {
  id?: string;
  /** Ziel für Knöpfe, die direkt ins erste Feld springen. */
  dateInputId?: string;
  title: string;
  intro: string;
  birthdate: string;
  onBirthdate: (value: string) => void;
  birthtime: string;
  onBirthtime: (value: string) => void;
  noTime?: boolean;
  /** Ohne Handler gibt es die Auswahl „Geburtszeit unbekannt“ nicht. */
  onNoTime?: (value: boolean) => void;
  query: string;
  onQuery: (value: string) => void;
  place: P | null;
  places: P[];
  onPlace: (place: P) => void;
  placesLoading: boolean;
  placesError: string | null;
  canSubmit: boolean;
  loading: boolean;
  onSubmit: () => void;
  onReset?: () => void;
  footer?: ReactNode;
  submitLabel?: string;
}) {
  // Leert beim Zurücksetzen auch ein halb ausgefülltes Datum.
  const [resets, setResets] = useState(0);
  return (
    <section
      id={id}
      className="relative isolate scroll-mt-24 overflow-hidden rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-10"
    >
      <StarBackdrop />

      <h2 className="text-balance text-3xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-base leading-7 text-white/85">{intro}</p>

      <form
        className="mt-7 space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit && !loading) onSubmit();
        }}
      >
        <div className="grid gap-6 md:grid-cols-2">
          <DateField
            key={resets}
            id={dateInputId}
            label="Dein Geburtstag"
            value={birthdate}
            onChange={onBirthdate}
            fieldClassName={nightField}
            labelClassName={nightLabel}
          />
          {noTime ? null : (
            <label className="min-w-0">
              <span className={nightLabel}>Deine Geburtszeit</span>
              <input
                type="time"
                value={birthtime}
                onChange={(e) => onBirthtime(e.target.value)}
                className={nightField}
              />
            </label>
          )}
        </div>

        {onNoTime ? (
          <div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base">
              <input
                type="checkbox"
                checked={noTime}
                onChange={(e) => onNoTime(e.target.checked)}
                className="h-6 w-6 shrink-0 accent-[#f2c14e]"
              />
              Ich kenne meine Geburtszeit nicht
            </label>
            {noTime ? (
              <p className="mt-2 text-base leading-7 text-white/80">
                Kein Problem. Dein Geburtstag reicht für Sonne und Mond. Nur der Aszendent braucht
                die Uhrzeit.
              </p>
            ) : null}
          </div>
        ) : null}

        {noTime ? null : (
          <PlaceField
            label="Dein Geburtsort"
            query={query}
            onQuery={onQuery}
            place={place}
            places={places}
            onPlace={onPlace}
            placesLoading={placesLoading}
            placesError={placesError}
          />
        )}

        <button type="submit" disabled={!canSubmit || loading} className={`${btnPrimary} h-14 w-full text-lg!`}>
          {loading ? "Der Himmel wird berechnet…" : submitLabel}
        </button>
      </form>

      {onReset ? (
        <button
          type="button"
          onClick={() => {
            setResets((n) => n + 1);
            onReset();
          }}
          className="mx-auto mt-3 block min-h-11 px-4 text-base text-lilac underline underline-offset-4 hover:text-white"
        >
          Eingaben löschen
        </button>
      ) : null}
      {footer}
    </section>
  );
}
