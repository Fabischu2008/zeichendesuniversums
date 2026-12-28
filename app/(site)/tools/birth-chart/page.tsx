"use client";

import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { VollreportCoachingCta } from "@/components/VollreportCoachingCta";
import { ToolFooterCta } from "@/components/ToolFooterCta";
import { btnPrimary } from "@/lib/ui";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  clearAstroSession,
  mergeAstroSession,
} from "@/lib/astro/profile-client-storage";

function safeJsonParse(raw: string): unknown {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return { _nonJson: true, raw };
  }
}

type Place = {
  id: string;
  label: string;
  city: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
};

export default function BirthChartToolPage() {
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
    meta?: { tz?: string; utc?: string };
  }>(null);

  const resultRef = useRef<HTMLDivElement | null>(null);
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
        const res = await fetch(
          `/api/geo/autocomplete?q=${encodeURIComponent(q)}`,
          { signal: ac.signal },
        );
        const raw = await res.text();
        const parsed = safeJsonParse(raw);
        const data = (parsed && typeof parsed === "object" ? parsed : {}) as {
          results?: Place[];
          message?: string;
        };
        if (!res.ok) {
          throw new Error(
            data.message || `Autocomplete nicht verfügbar (HTTP ${res.status}).`,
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

  useEffect(() => {
    if (big3 && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [big3]);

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
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <PageIntro
        back={{ href: "/tools", label: "Zur Themenwahl" }}
        eyebrow="Rechner · Geburtshoroskop"
        title="Dein Geburtshoroskop"
      >
        <p>
          Gib deine Geburtsdaten ein und lies sofort dein Horoskop. Kostenlos und
          ohne Anmeldung.
        </p>
      </PageIntro>

      <section className="rounded-2xl border border-black/5 bg-white/60 p-4 sm:rounded-3xl sm:p-8 dark:border-white/10 dark:bg-white/5">
        <h2 className="text-lg font-semibold tracking-tight">
          Schritt 1 · Geburtsdaten
        </h2>
        <p className="mt-1 text-sm text-black/60 dark:text-white/60">
          Je genauer die Uhrzeit, desto genauer dein Aszendent.
        </p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <label className="min-w-0 space-y-2">
            <span className="text-sm font-medium">Geburtsdatum</span>
            <input
              value={birthdate}
              onChange={(e) => {
                setBirthdate(e.target.value);
                setBig3(null);
              }}
              type="date"
              className="h-12 w-full min-w-0 max-w-full appearance-none rounded-2xl border border-black/10 bg-white px-4 text-sm box-border dark:border-white/15 dark:bg-black/20"
            />
          </label>

          {noTime ? null : (
          <label className="min-w-0 space-y-2">
            <span className="text-sm font-medium">Geburtszeit</span>
            <input
              value={birthtime}
              onChange={(e) => {
                setBirthtime(e.target.value);
                setBig3(null);
              }}
              type="time"
              className="h-12 w-full min-w-0 max-w-full appearance-none rounded-2xl border border-black/10 bg-white px-4 text-sm box-border dark:border-white/15 dark:bg-black/20"
            />
          </label>
          )}
        </div>

        <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-base">
          <input
            type="checkbox"
            checked={noTime}
            onChange={(e) => {
              setNoTime(e.target.checked);
              setBig3(null);
              setCalcError(null);
            }}
            className="h-5 w-5 shrink-0 accent-[#80590d]"
          />
          Ich kenne meine Geburtszeit nicht
        </label>
        {noTime ? (
          <p className="text-sm leading-6 text-black/70">
            Kein Problem. Dein Geburtsdatum reicht für Sonne und Mond. Nur der
            Aszendent braucht die Uhrzeit.
          </p>
        ) : null}

        {noTime ? null : (
        <div className="mt-6">
          <label className="min-w-0 space-y-2">
            <span className="text-sm font-medium">Geburtsort</span>
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPlace(null);
                setBig3(null);
              }}
              placeholder="z. B. Tokyo, Nairobi oder Kaiserslautern"
              className="h-12 w-full min-w-0 max-w-full rounded-2xl border border-black/10 bg-white px-4 text-sm box-border outline-none focus:border-black/30 dark:border-white/15 dark:bg-black/20 dark:focus:border-white/30"
            />
          </label>

          {placesError ? (
            <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
              {placesError}
            </p>
          ) : null}

          {placesLoading ? (
            <p className="mt-2 text-sm text-black/60 dark:text-white/60">
              Suche Orte…
            </p>
          ) : null}

          {place ? (
            <div className="mt-3 rounded-2xl border border-gold-ink/20 bg-gold/10 p-4 text-sm text-violet-900 dark:text-violet-200">
              Ausgewählt: <span className="font-medium">{place.label}</span>
            </div>
          ) : null}

          {!place && places.length > 0 ? (
            <div className="mt-3 grid gap-2">
              {places.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPlace(p);
                    setQuery(p.label);
                    setPlaces([]);
                  }}
                  className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-left text-sm hover:bg-black/5 dark:border-white/15 dark:bg-transparent dark:hover:bg-white/10"
                >
                  {p.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        )}

        <div className="mt-8">
          <button
            type="button"
            disabled={!canCalculate || calcLoading}
            onClick={() => void calculate()}
            className={`${btnPrimary} w-full`}
          >
            {calcLoading ? "Berechne..." : "Horoskop berechnen"}
          </button>
          <button
            type="button"
            onClick={resetInputs}
            className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-full border border-black/10 bg-white px-6 text-sm font-medium text-black hover:bg-black/5 dark:border-white/15 dark:bg-transparent dark:text-white dark:hover:bg-white/10"
          >
            Eingaben zurücksetzen
          </button>
        </div>
      </section>

      <section
        ref={resultRef}
        aria-live="polite"
        className="scroll-mt-24 space-y-6 rounded-2xl border border-black/5 bg-white p-4 sm:space-y-8 sm:rounded-3xl sm:p-8 dark:border-white/10 dark:bg-white/5"
      >
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Schritt 2 · Dein Ergebnis
        </h2>
        {calcError ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">{calcError}</p>
        ) : null}

        {big3 ? (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["Sonne", big3.sun],
                  ["Mond", big3.moon],
                  ["Aszendent", big3.ascendant ?? "nur mit Uhrzeit"],
                ] as const
              ).map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-black/10 bg-white px-4 py-3 dark:border-white/15 dark:bg-black/20"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/65 dark:text-white/50">
                    {label}
                  </p>
                  <p className="mt-1 text-lg font-semibold">{value}</p>
                </div>
              ))}
            </div>
            {big3.ascendant ? (
              <div className="mt-5 rounded-2xl border border-gold-ink/20 bg-gold/10 p-4">
                <p className="text-base text-black/75">
                  Das war erst der Anfang. In deinem Profil findest du alle
                  Planeten und Häuser. Kostenlos.
                </p>
                <Link href="/tools/birth-chart/profile#vollreport" className={`${btnPrimary} mt-3`}>
                  Mein ganzes Profil öffnen
                </Link>
              </div>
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
        ) : (
          <p className="text-sm text-black/65 dark:text-white/65">
            Hier erscheint gleich dein Ergebnis.
          </p>
        )}
      </section>

      <ToolFooterCta />
    </div>
  );
}
