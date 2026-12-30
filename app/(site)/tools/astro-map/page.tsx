"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import countries110m from "world-atlas/countries-110m.json";
import { BirthDataForm, PlaceField, StarBackdrop } from "@/components/BirthDataForm";
import { PageIntro } from "@/components/PageIntro";
import { ToolFooterCta } from "@/components/ToolFooterCta";
import { useGeoPlaces, type GeoPlace } from "@/hooks/useGeoPlaces";
import type { AstroMapAngle, AstroMapLine, AstroMapPoint } from "@/lib/astro/astro-map";
import { goodPlaces, influencesAt, KIND_PLANETS, MAP_THEMES, placeEffect } from "@/lib/astro/map-places";

function projectPoint(point: AstroMapPoint, width: number, height: number) {
  const projection = geoNaturalEarth1()
    .translate([width / 2, height / 2])
    .scale(width / 6.2);
  const projected = projection([point.lon, point.lat]);
  return projected
    ? { x: projected[0], y: projected[1] }
    : { x: Number.NaN, y: Number.NaN };
}

function lineToSvgPath(points: AstroMapPoint[], width: number, height: number) {
  if (!points.length) return "";
  const [first, ...rest] = points;
  const p0 = projectPoint(first, width, height);
  let path = `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)}`;
  let prevLon = first.lon;

  for (const point of rest) {
    if (Math.abs(point.lon - prevLon) > 180) {
      const jump = projectPoint(point, width, height);
      path += ` M ${jump.x.toFixed(2)} ${jump.y.toFixed(2)}`;
    } else {
      const p = projectPoint(point, width, height);
      path += ` L ${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
    }
    prevLon = point.lon;
  }
  return path;
}

function AstroMapSvg({
  lines,
  marks,
}: {
  lines: AstroMapLine[];
  /** Orte, die auf der Karte als Punkt erscheinen. */
  marks: { name: string; lat: number; lon: number }[];
}) {
  const width = 1100;
  const height = 540;
  const projection = useMemo(
    () => geoNaturalEarth1().translate([width / 2, height / 2]).scale(width / 6.2),
    [width, height],
  );
  const pathBuilder = useMemo(() => geoPath(projection), [projection]);

  const landFeature = useMemo(() => {
    const topo = countries110m as unknown as Record<string, unknown>;
    return feature(
      topo as never,
      (topo.objects as { land: unknown }).land as never,
    ) as unknown as GeoJSON.Feature;
  }, []);
  const countriesFeature = useMemo(() => {
    const topo = countries110m as unknown as Record<string, unknown>;
    return feature(
      topo as never,
      (topo.objects as { countries: unknown }).countries as never,
    ) as unknown as GeoJSON.FeatureCollection;
  }, []);

  const landPath = pathBuilder(landFeature as never) ?? "";
  const countryPaths = countriesFeature.features
    .map((f) => pathBuilder(f as never))
    .filter((d): d is string => Boolean(d));

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full rounded-2xl border border-gold/45 bg-night text-white"
      role="img"
      aria-label="Weltkarte mit den Linien deiner Planeten"
    >
      <defs>
        <linearGradient id="oceanGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#140b26" />
          <stop offset="100%" stopColor="#221440" />
        </linearGradient>
        <linearGradient id="landGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a3678" />
          <stop offset="100%" stopColor="#3a2963" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width={width} height={height} fill="url(#oceanGradient)" />

      {Array.from({ length: 11 }).map((_, i) => {
        const lat = 80 - i * 16;
        const pLeft = projection([-180, lat]);
        const pRight = projection([180, lat]);
        if (!pLeft || !pRight) return null;
        return (
          <line
            key={`lat-${i}`}
            x1={pLeft[0]}
            y1={pLeft[1]}
            x2={pRight[0]}
            y2={pRight[1]}
            stroke="currentColor"
            strokeOpacity="0.08"
            strokeWidth="1"
          />
        );
      })}
      {Array.from({ length: 13 }).map((_, i) => {
        const lon = -180 + i * 30;
        const pTop = projection([lon, 82]);
        const pBottom = projection([lon, -82]);
        if (!pTop || !pBottom) return null;
        return (
          <line
            key={`lon-${i}`}
            x1={pTop[0]}
            y1={pTop[1]}
            x2={pBottom[0]}
            y2={pBottom[1]}
            stroke="currentColor"
            strokeOpacity="0.08"
            strokeWidth="1"
          />
        );
      })}

      <path
        d={landPath}
        fill="url(#landGradient)"
        stroke="#8f7bbd"
        strokeOpacity="0.95"
        strokeWidth="0.9"
      />

      {countryPaths.map((d, idx) => (
        <path
          key={`country-${idx}`}
          d={d}
          fill="none"
          stroke="#c9bedf"
          strokeOpacity="0.28"
          strokeWidth="0.45"
        />
      ))}

      {lines.map((line) => (
        <path
          key={line.id}
          d={lineToSvgPath(line.points, width, height)}
          fill="none"
          stroke={line.color}
          strokeWidth="3.2"
          strokeOpacity="0.95"
        />
      ))}

      {marks.map((mark) => {
        const point = projectPoint(mark, width, height);
        return (
          <circle key={mark.name} cx={point.x} cy={point.y} r="9" fill="#fff" stroke="#140b26" strokeWidth="3" />
        );
      })}
    </svg>
  );
}

/** Ein Eintrag mit Planetenfarbe, Überschrift und einem Satz in Alltagssprache. */
function PlaceRow({ line, title }: { line: AstroMapLine; title: string }) {
  return (
    <li className="flex gap-4 py-4 first:pt-0 last:pb-0">
      <span
        aria-hidden
        className="mt-1.5 h-4 w-4 shrink-0 rounded-full"
        style={{ backgroundColor: line.color }}
      />
      <div className="min-w-0">
        <h3 className="text-xl font-bold">{title}</h3>
        <p className="mt-1 text-base leading-7 text-white/85">{placeEffect(line)}</p>
        <p className="mt-1 text-base text-lilac">Linie: {line.planetName}</p>
      </div>
    </li>
  );
}

function MapResult({ lines }: { lines: AstroMapLine[] }) {
  const [angle, setAngle] = useState<AstroMapAngle>("DC");
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState<GeoPlace | null>(null);
  const geo = useGeoPlaces(query);

  const theme = MAP_THEMES.find((t) => t.angle === angle) ?? MAP_THEMES[0];
  const places = useMemo(() => goodPlaces(lines, angle), [lines, angle]);
  const shownLines = useMemo(() => {
    return lines.filter((line) => line.angle === angle && KIND_PLANETS.includes(line.planetKey));
  }, [lines, angle]);
  const influences = useMemo(() => (place ? influencesAt(place, lines) : []), [place, lines]);

  return (
    <div className="space-y-8">
      <section className="relative isolate overflow-hidden rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-10">
        <StarBackdrop />
        <h2 className="text-balance text-3xl font-semibold tracking-tight">Deine Weltkarte</h2>
        <p className="mt-2 text-base leading-7 text-white/85">Was suchst du? Tippe es an.</p>
        <div role="group" aria-label="Lebensbereich" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {MAP_THEMES.map((t) => (
            <button
              key={t.angle}
              type="button"
              aria-pressed={t.angle === angle}
              onClick={() => setAngle(t.angle)}
              className={`min-h-12 rounded-full border px-4 text-base font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-gold/70 ${
                t.angle === angle ? "border-gold bg-gold text-night" : "border-gold/40 bg-night-soft text-white hover:border-gold"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          <AstroMapSvg lines={shownLines} marks={places.flatMap((p) => p.places)} />
        </div>

        <div aria-live="polite">
          <h3 className="mt-7 text-2xl font-semibold tracking-tight">{theme.title}</h3>
          <p className="mt-1 text-base leading-7 text-white/85">{theme.intro}</p>
          {places.length ? (
            <ul className="mt-5 divide-y divide-white/15">
              {places.map((p) => (
                <PlaceRow key={p.line.id} line={p.line} title={p.places.map((x) => x.name).join(" und ")} />
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-base leading-7 text-white/85">
              Deine Linien laufen hier vor allem übers Meer. Prüf unten einfach deinen Wunschort.
            </p>
          )}
        </div>
      </section>

      <section className="relative isolate overflow-hidden rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-10">
        <StarBackdrop />
        <h2 className="text-balance text-3xl font-semibold tracking-tight">Prüf deinen Wunschort</h2>
        <p className="mb-6 mt-2 text-base leading-7 text-white/85">
          Dein Wohnort, das nächste Reiseziel oder ein Ort, der dir nicht aus dem Kopf geht.
        </p>
        <PlaceField
          label="Welcher Ort?"
          query={query}
          onQuery={(value) => {
            setQuery(value);
            setPlace(null);
          }}
          place={place}
          places={geo.places}
          onPlace={(p) => {
            setPlace(p);
            setQuery(p.label);
          }}
          placesLoading={geo.loading}
          placesError={geo.error}
        />
        {place ? (
          <div aria-live="polite" className="mt-7">
            {influences.length ? (
              <ul className="divide-y divide-white/15">
                {influences.map(({ line }) => (
                  <PlaceRow
                    key={line.id}
                    line={line}
                    title={MAP_THEMES.find((t) => t.angle === line.angle)?.label ?? line.planetName}
                  />
                ))}
              </ul>
            ) : (
              <p className="text-base leading-7 text-white/85">
                Hier läuft keine deiner Linien in der Nähe. Der Ort ist neutral: Er drängt dich zu nichts, du
                bestimmst selbst, was er für dich wird.
              </p>
            )}
          </div>
        ) : null}
      </section>

      <p className="text-balance text-center text-base leading-7 text-black/75">
        Die Karte ist eine Anregung, kein Urteil. Glücklich werden kannst du überall.
      </p>
    </div>
  );
}

export default function AstroMapToolPage() {
  const [birthdate, setBirthdate] = useState("");
  const [birthtime, setBirthtime] = useState("");
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState<GeoPlace | null>(null);
  const geo = useGeoPlaces(query);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lines, setLines] = useState<AstroMapLine[] | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (lines) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [lines]);

  const canSubmit =
    /^\d{4}-\d{2}-\d{2}$/.test(birthdate) && /^\d{2}:\d{2}$/.test(birthtime) && place !== null;

  async function calculate() {
    if (!place) return;
    setLoading(true);
    setError(null);
    setLines(null);
    try {
      const res = await fetch("/api/tools/astro-map", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          date: birthdate,
          time: birthtime,
          location: {
            name: place.city || place.label,
            lat: place.lat,
            lon: place.lon,
            countryCode: place.countryCode,
          },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { lines?: AstroMapLine[]; message?: string };
      if (!res.ok || !data.lines?.length) {
        throw new Error(data.message || "Das hat gerade nicht geklappt. Bitte versuch es noch einmal.");
      }
      setLines(data.lines);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Das hat gerade nicht geklappt. Bitte versuch es noch einmal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <PageIntro
        back={{ href: "/tools", label: "Zur Themenwahl" }}
        eyebrow="Rechner · Astro-Karte"
        title="Welche Orte tun dir gut?"
      >
        <p>Finde Orte für die Liebe, zum Ankommen, für deinen Beruf und für dich selbst. Kostenlos.</p>
      </PageIntro>

      <BirthDataForm
        title="Wann und wo wurdest du geboren?"
        intro="Für die Karte brauchst du deine Geburtszeit. Sie steht oft in der Geburtsurkunde."
        birthdate={birthdate}
        onBirthdate={(value) => {
          setBirthdate(value);
          setLines(null);
        }}
        birthtime={birthtime}
        onBirthtime={(value) => {
          setBirthtime(value);
          setLines(null);
        }}
        query={query}
        onQuery={(value) => {
          setQuery(value);
          setPlace(null);
          setLines(null);
        }}
        place={place}
        places={geo.places}
        onPlace={(p) => {
          setPlace(p);
          setQuery(p.label);
        }}
        placesLoading={geo.loading}
        placesError={geo.error}
        canSubmit={canSubmit}
        loading={loading}
        onSubmit={() => void calculate()}
        submitLabel="Meine Orte zeigen"
        footer={<BirthTimeHint error={error} />}
      />

      <div ref={resultRef} className="scroll-mt-24">
        {lines ? <MapResult lines={lines} /> : null}
      </div>

      <ToolFooterCta />
    </div>
  );
}

function BirthTimeHint({ error }: { error: string | null }) {
  return (
    <>
      {error ? (
        <p role="alert" className="mt-5 text-base text-red-300">
          {error}
        </p>
      ) : null}
      <p className="mt-5 text-base leading-7 text-white/85">
        Du kennst sie nicht? Dein{" "}
        <Link href="/tools/birth-chart" className="font-medium text-gold underline underline-offset-4">
          Horoskop
        </Link>{" "}
        geht auch ohne.
      </p>
    </>
  );
}
