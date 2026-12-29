"use client";

import { Big3Cards } from "@/components/Big3Cards";
import { PosterTeaser } from "@/components/PosterTeaser";
import type { Big3Decans } from "@/lib/astro/simple-reading";
import { BirthDataForm } from "@/components/BirthDataForm";
import { ChangeInputButton } from "@/components/ChangeInputButton";
import { HoroscopeEmailCard } from "@/components/HoroscopeEmailCard";
import { VollreportCoachingCta } from "@/components/VollreportCoachingCta";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  clearAstroSession,
  mergeAstroSession,
} from "@/lib/astro/profile-client-storage";

type Place = {
  id: string;
  label: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
};

function safeJsonParse(raw: string): unknown {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return { _nonJson: true, raw };
  }
}

export function GeburtshoroskopLandingFunnel() {
  const [birthdate, setBirthdate] = useState("");
  const [birthtime, setBirthtime] = useState("");
  const [noTime, setNoTime] = useState(false);
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [place, setPlace] = useState<Place | null>(null);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [calcLoading, setCalcLoading] = useState(false);
  const [calcError, setCalcError] = useState<string | null>(null);
  const [big3, setBig3] = useState<null | {
    sun: string;
    moon: string;
    ascendant: string | null;
    decans?: Big3Decans;
    meta?: { tz?: string; utc?: string };
  }>(null);

  const abortRef = useRef<AbortController | null>(null);

  function resetInputs() {
    setBirthdate("");
    setBirthtime("");
    setNoTime(false);
    setQuery("");
    setPlaces([]);
    setPlace(null);
    setPlacesError(null);
    setCalcError(null);
    setBig3(null);
    clearAstroSession();
  }

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const fresh = url.searchParams.get("fresh");
    if (fresh !== "1") return;
    resetInputs();
    url.searchParams.delete("fresh");
    window.history.replaceState({}, "", url.toString());
  }, []);

  useEffect(() => {
    const q = query.trim();
    setPlacesError(null);

    if (q.length < 2) {
      setPlaces([]);
      return;
    }

    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;

    const t = setTimeout(async () => {
      setPlacesLoading(true);
      try {
        const res = await fetch(`/api/geo/autocomplete?q=${encodeURIComponent(q)}`, {
          signal: ac.signal,
        });
        const raw = await res.text();
        const parsed = safeJsonParse(raw);
        const data = (parsed && typeof parsed === "object" ? parsed : {}) as {
          results?: Place[];
          message?: string;
        };
        if (!res.ok) {
          throw new Error(
            data.message || `Autocomplete nicht verfuegbar (HTTP ${res.status}).`,
          );
        }
        setPlaces(Array.isArray(data.results) ? data.results : []);
      } catch (e) {
        if ((e as { name?: string }).name === "AbortError") return;
        setPlacesError(e instanceof Error ? e.message : "Unbekannter Fehler");
      } finally {
        setPlacesLoading(false);
      }
    }, 250);

    return () => clearTimeout(t);
  }, [query]);

  const canCalculate = useMemo(() => {
    return Boolean(
      /^\d{4}-\d{2}-\d{2}$/.test(birthdate) &&
        (noTime || (/^\d{2}:\d{2}$/.test(birthtime) && place)),
    );
  }, [birthdate, birthtime, noTime, place]);

  async function calculate() {
    if (!noTime && !place) return;
    setCalcLoading(true);
    setCalcError(null);
    setBig3(null);
    try {
      const res = await fetch("/api/tools/big3", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          date: birthdate,
          ...(noTime || !place
            ? {}
            : {
                time: birthtime,
                location: {
                  name: place.city || place.label,
                  lat: place.lat,
                  lon: place.lon,
                  countryCode: place.countryCode,
                },
              }),
        }),
      });
      const raw = await res.text();
      const parsed = safeJsonParse(raw);
      const data = (parsed && typeof parsed === "object" ? parsed : {}) as
        | {
            sun: string;
            moon: string;
            ascendant: string | null;
            decans?: Big3Decans;
            meta?: { tz?: string; utc?: string };
          }
        | { message?: string; raw?: string; _nonJson?: boolean };

      if (!res.ok) {
        throw new Error(
          ("message" in data && data.message) ||
            (("_nonJson" in data && data._nonJson)
              ? `Berechnung fehlgeschlagen (HTTP ${res.status}). Server lieferte kein JSON.`
              : `Berechnung fehlgeschlagen (HTTP ${res.status}).`),
        );
      }
      if (!("sun" in data) || !("moon" in data) || !("ascendant" in data)) {
        throw new Error("Unerwartete Antwort vom Server.");
      }
      setBig3(data);
      if (!noTime && place && data.ascendant) {
        mergeAstroSession({
          birthdate,
          birthtime,
          place,
          big3: { ...data, ascendant: data.ascendant },
        });
      }
    } catch (e) {
      setCalcError(e instanceof Error ? e.message : "Unbekannter Fehler");
    } finally {
      setCalcLoading(false);
    }
  }

  return (
    <>
      <BirthDataForm
        id="daten-eingeben"
        dateInputId="landing-birthdate-input"
        title="Wann und wo wurdest du geboren?"
        intro="Je genauer die Uhrzeit, desto genauer dein Aszendent."
        birthdate={birthdate}
        onBirthdate={(v) => {
          setBirthdate(v);
          setBig3(null);
        }}
        birthtime={birthtime}
        onBirthtime={(v) => {
          setBirthtime(v);
          setBig3(null);
        }}
        noTime={noTime}
        onNoTime={(v) => {
          setNoTime(v);
          setBig3(null);
          setCalcError(null);
        }}
        query={query}
        onQuery={(v) => {
          setQuery(v);
          setPlace(null);
          setBig3(null);
        }}
        place={place}
        places={places}
        onPlace={(p) => {
          setPlace(p);
          setQuery(p.label);
          setPlaces([]);
        }}
        placesLoading={placesLoading}
        placesError={placesError}
        canSubmit={canCalculate}
        loading={calcLoading}
        onSubmit={() => void calculate()}
        onReset={resetInputs}
      />

      <section aria-live="polite" className="space-y-5">
        {calcError ? (
          <p className="text-sm text-red-600 dark:text-red-400">{calcError}</p>
        ) : null}

        {big3 ? (
          <div className="space-y-4">
            <ChangeInputButton
              onClick={() => document.getElementById("daten-eingeben")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            />
            <Big3Cards sun={big3.sun} moon={big3.moon} ascendant={big3.ascendant} decans={big3.decans} />
            {big3.ascendant && place ? (
              <>
                <HoroscopeEmailCard birthdate={birthdate} birthtime={birthtime} place={place} />
                <PosterTeaser birthdate={birthdate} birthtime={birthtime} place={place} />
              </>
            ) : (
              <p className="text-base leading-7 text-black/75">
                {big3.sun.includes(" oder ") || big3.moon.includes(" oder ")
                  ? "An deinem Geburtstag wechselte ein Zeichen. Welches der beiden stimmt, hängt von der Uhrzeit ab. "
                  : ""}
                Deine Geburtszeit steht oft in der Geburtsurkunde. Sonst hilft
                das Standesamt an deinem Geburtsort.
              </p>
            )}
            <VollreportCoachingCta sign={big3.sun} />
          </div>
        ) : null}
      </section>
    </>
  );
}
