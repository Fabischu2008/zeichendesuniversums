"use client";

import type { Dispatch, SetStateAction } from "react";
import { nightField, nightLabel, PlaceField } from "@/components/BirthDataForm";
import { useGeoPlaces, type GeoPlace } from "@/hooks/useGeoPlaces";

export type PersonForm = {
  name: string;
  birthdate: string;
  birthtime: string;
  query: string;
  place: GeoPlace | null;
};

export const emptyPerson: PersonForm = { name: "", birthdate: "", birthtime: "", query: "", place: null };

export function isComplete(p: PersonForm) {
  return /^\d{4}-\d{2}-\d{2}$/.test(p.birthdate) && /^\d{2}:\d{2}$/.test(p.birthtime) && p.place !== null;
}

export function toRequest(p: PersonForm) {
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
}: {
  legend: string;
  form: PersonForm;
  setForm: Dispatch<SetStateAction<PersonForm>>;
  nameRequired?: boolean;
}) {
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
        <label className="block min-w-0">
          <span className={nightLabel}>Geburtstag</span>
          <input
            type="date"
            value={form.birthdate}
            onChange={(e) => patch({ birthdate: e.target.value })}
            className={nightField}
          />
        </label>
        <label className="block min-w-0">
          <span className={nightLabel}>Geburtszeit</span>
          <input
            type="time"
            value={form.birthtime}
            onChange={(e) => patch({ birthtime: e.target.value })}
            className={nightField}
          />
        </label>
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
      </div>
    </fieldset>
  );
}
