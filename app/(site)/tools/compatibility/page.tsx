"use client";

import Link from "next/link";
import type { Dispatch, SetStateAction } from "react";
import { useRef, useState } from "react";
import { nightField, nightLabel, PlaceField, StarBackdrop } from "@/components/BirthDataForm";
import { CoupleResult, type CoupleReport } from "@/components/CoupleResult";
import { PageIntro } from "@/components/PageIntro";
import { ToolFooterCta } from "@/components/ToolFooterCta";
import { VollreportCoachingCta } from "@/components/VollreportCoachingCta";
import { useGeoPlaces, type GeoPlace } from "@/hooks/useGeoPlaces";
import { btnPrimary } from "@/lib/ui";

type PersonForm = {
  name: string;
  birthdate: string;
  birthtime: string;
  query: string;
  place: GeoPlace | null;
};

const emptyPerson: PersonForm = { name: "", birthdate: "", birthtime: "", query: "", place: null };

function isComplete(p: PersonForm) {
  return /^\d{4}-\d{2}-\d{2}$/.test(p.birthdate) && /^\d{2}:\d{2}$/.test(p.birthtime) && p.place !== null;
}

function toRequest(p: PersonForm) {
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

function PersonFields({
  legend,
  form,
  setForm,
}: {
  legend: string;
  form: PersonForm;
  setForm: Dispatch<SetStateAction<PersonForm>>;
}) {
  const geo = useGeoPlaces(form.query);
  const patch = (values: Partial<PersonForm>) => setForm((f) => ({ ...f, ...values }));
  return (
    <fieldset className="min-w-0 rounded-3xl border border-gold/35 bg-night/60 p-5 sm:p-7">
      <legend className="px-2 font-heading text-2xl font-bold">{legend}</legend>
      <div className="space-y-6">
        <label className="block min-w-0">
          <span className={nightLabel}>Vorname (freiwillig)</span>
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

export default function CompatibilityToolPage() {
  const [a, setA] = useState<PersonForm>(emptyPerson);
  const [b, setB] = useState<PersonForm>(emptyPerson);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<CoupleReport | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);

  const canSubmit = isComplete(a) && isComplete(b);

  function showTop() {
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  async function calculate() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/tools/synastry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ a: toRequest(a), b: toRequest(b) }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<CoupleReport>;
      if (!res.ok || !data.synastry || !data.deepComparison || !data.a?.profile || !data.b?.profile) {
        throw new Error();
      }
      setReport(data as CoupleReport);
      showTop();
    } catch {
      setError("Das hat nicht geklappt. Bitte prüf die Angaben und versuch es noch einmal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <PageIntro
        back={{ href: "/tools", label: "Zur Themenwahl" }}
        eyebrow="Rechner · Paaranalyse"
        title="Passt ihr zusammen?"
      >
        <p>Leg eure beiden Horoskope nebeneinander und lies, was euch verbindet und wo es knirscht. Kostenlos.</p>
      </PageIntro>

      <div ref={topRef} className="scroll-mt-32" aria-live="polite">
        {report ? (
          <div className="space-y-12">
            <CoupleResult
              report={report}
              nameA={a.name.trim() || "Du"}
              nameB={b.name.trim() || "Dein Gegenüber"}
            />
            <button
              type="button"
              onClick={() => {
                setReport(null);
                showTop();
              }}
              className="mx-auto block min-h-11 px-4 text-base font-medium text-violet-800 underline underline-offset-4"
            >
              Eingaben ändern
            </button>
            <VollreportCoachingCta
              context="relationship"
              sign={report.a.profile.planets.find((p) => p.key === "sun")?.sign}
            />
          </div>
        ) : (
          <section className="relative isolate overflow-hidden rounded-3xl border border-gold/45 bg-night p-4 pt-6 text-white sm:p-10">
            <StarBackdrop />
            <div className="px-2 sm:px-0">
              <h2 className="text-balance text-3xl font-semibold tracking-tight">Wann und wo wurdet ihr geboren?</h2>
              <p className="mt-2 text-base leading-7 text-white/85">
                Die Uhrzeit steht oft in der Geburtsurkunde. Du kennst sie nicht? Dein{" "}
                <Link href="/tools/birth-chart" className="font-medium text-gold underline underline-offset-4">
                  eigenes Horoskop
                </Link>{" "}
                geht auch ohne.
              </p>
            </div>
            <form
              className="mt-7 space-y-6"
              onSubmit={(e) => {
                e.preventDefault();
                if (canSubmit && !loading) void calculate();
              }}
            >
              <div className="grid items-start gap-6 md:grid-cols-2">
                <PersonFields legend="Du" form={a} setForm={setA} />
                <PersonFields legend="Dein Gegenüber" form={b} setForm={setB} />
              </div>
              <button type="submit" disabled={!canSubmit || loading} className={`${btnPrimary} h-14 w-full text-lg!`}>
                {loading ? "Der Himmel wird berechnet…" : "Passen wir zusammen?"}
              </button>
              {error ? (
                <p role="alert" className="text-base text-red-300">
                  {error}
                </p>
              ) : null}
            </form>
          </section>
        )}
      </div>

      <ToolFooterCta />
    </div>
  );
}
