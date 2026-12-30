"use client";

import type { Dispatch, SetStateAction } from "react";
import { nightField, nightLabel, PlaceField } from "@/components/BirthDataForm";
import { DateField } from "@/components/DateField";
import { useGeoPlaces, type GeoPlace } from "@/hooks/useGeoPlaces";

export type PersonForm = {
  name: string;
  birthdate: string;
  birthtime: string;
  query: string;
  place: GeoPlace | null;
  /** „Weiß ich nicht“: nur in der Paaranalyse wählbar. */
  noTime?: boolean;
  noPlace?: boolean;
};

export const emptyPerson: PersonForm = { name: "", birthdate: "", birthtime: "", query: "", place: null };

export function isComplete(p: PersonForm) {
  return /^\d{4}-\d{2}-\d{2}$/.test(p.birthdate) && /^\d{2}:\d{2}$/.test(p.birthtime) && p.place !== null;
}

/** Für die Paaranalyse reicht der Geburtstag, wenn der Rest bewusst fehlt. */
export function canCompare(p: PersonForm) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.birthdate)) return false;
  return Boolean(p.noTime) || (/^\d{2}:\d{2}$/.test(p.birthtime) && (Boolean(p.noPlace) || p.place !== null));
}

export function toRequest(p: PersonForm) {
  if (p.noTime) return { date: p.birthdate };
  if (p.noPlace) return { date: p.birthdate, time: p.birthtime };
  return {
    date: p.birthdate,
    time: p.birthtime,
    location: {
      name: p.place?.city || p.place?.label,
      lat: p.place?.lat,
      lon: p.place?.lon,
      countryCode: p.place?.countryCode,
    },
  };
}

export function PersonFields({
  legend,
  form,
  setForm,
  nameRequired = false,
  allowUnknown = false,
}: {
  legend: string;
  form: PersonForm;
  setForm: Dispatch<SetStateAction<PersonForm>>;
  nameRequired?: boolean;
  /** Zeigt Häkchen für unbekannte Uhrzeit und unbekannten Ort. */
  allowUnknown?: boolean;
}) {
  const noTime = allowUnknown && Boolean(form.noTime);
  const noPlace = allowUnknown && Boolean(form.noPlace);
  const geo = useGeoPlaces(form.query);
  const patch = (values: Partial<PersonForm>) => setForm((f) => ({ ...f, ...values }));
  return (
    <fieldset className="min-w-0 rounded-3xl border border-gold/35 bg-night/60 p-5 sm:p-7">
      <legend className="px-2 font-heading text-2xl font-bold">{legend}</legend>
      <div className="space-y-6">
        <label className="block min-w-0">
          <span className={nightLabel}>{nameRequired ? "Vorname" : "Vorname (freiwillig)"}</span>
          <input
            value={form.name}
            onChange={(e) => patch({ name: e.target.value })}
            maxLength={24}
            autoComplete="off"
            className={nightField}
          />
        </label>
        <DateField
          label="Geburtstag"
          value={form.birthdate}
          onChange={(birthdate) => patch({ birthdate })}
          fieldClassName={nightField}
          labelClassName={nightLabel}
        />
        <div>
          {noTime ? (
            <p className={nightLabel}>Geburtszeit</p>
          ) : (
            <label className="block min-w-0">
              <span className={nightLabel}>Geburtszeit</span>
              <input
                type="time"
                value={form.birthtime}
                onChange={(e) => patch({ birthtime: e.target.value })}
                className={nightField}
              />
            </label>
          )}
          {allowUnknown ? (
            <UnknownCheck label="Uhrzeit weiß ich nicht" checked={noTime} onChange={(v) => patch({ noTime: v })} />
          ) : null}
          {noTime ? (
            <p className="mt-1 text-base leading-7 text-white/80">
              Kein Problem, den Geburtsort brauchst du dann auch nicht. Es fehlt nur der Aszendent, an manchen Tagen
              auch der Mond.
            </p>
          ) : null}
        </div>
        {noTime ? null : (
          <div>
            {noPlace ? (
              <p className={nightLabel}>Geburtsort</p>
            ) : (
              <PlaceField
                label="Geburtsort"
                query={form.query}
                onQuery={(query) => patch({ query, place: null })}
                place={form.place}
                places={geo.places}
                onPlace={(place) => patch({ place, query: place.label })}
                placesLoading={geo.loading}
                placesError={geo.error}
              />
            )}
            {allowUnknown ? (
              <UnknownCheck label="Ort weiß ich nicht" checked={noPlace} onChange={(v) => patch({ noPlace: v })} />
            ) : null}
            {noPlace ? (
              <p className="mt-1 text-base leading-7 text-white/80">
                Kein Problem. Es fehlt nur der Aszendent, an manchen Tagen auch der Mond.
              </p>
            ) : null}
          </div>
        )}
      </div>
    </fieldset>
  );
}

function UnknownCheck({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-base">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-6 w-6 shrink-0 accent-[#f2c14e]"
      />
      {label}
    </label>
  );
}
