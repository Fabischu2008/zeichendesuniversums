"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { StarBackdrop } from "@/components/BirthDataForm";
import { ChangeInputButton } from "@/components/ChangeInputButton";
import { CouplePosterTeaser } from "@/components/CouplePosterTeaser";
import { CoupleResult, type CoupleReport } from "@/components/CoupleResult";
import { emptyPerson, isComplete, PersonFields, toRequest, type PersonForm } from "@/components/PersonFields";
import { PageIntro } from "@/components/PageIntro";
import { ToolFooterCta } from "@/components/ToolFooterCta";
import { VollreportCoachingCta } from "@/components/VollreportCoachingCta";
import { useBackToForm } from "@/hooks/useBackToForm";
import { btnPrimary } from "@/lib/ui";

/** Eingaben bleiben in diesem Tab erhalten, auch nach einem Abstecher zum Poster. */
const INPUT_KEY = "zd:paaranalyse:eingaben_v1";

function readInputs(): { a: PersonForm; b: PersonForm } | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(INPUT_KEY) ?? "null") as { a: PersonForm; b: PersonForm } | null;
    return saved?.a && saved.b ? saved : null;
  } catch {
    return null;
  }
}

function saveInputs(a: PersonForm, b: PersonForm) {
  try {
    sessionStorage.setItem(INPUT_KEY, JSON.stringify({ a, b }));
  } catch {
    /* privater Modus */
  }
}

export default function CompatibilityToolPage() {
  const [a, setA] = useState<PersonForm>(emptyPerson);
  const [b, setB] = useState<PersonForm>(emptyPerson);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<CoupleReport | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);

  const canSubmit = isComplete(a) && isComplete(b);

  const showTop = useCallback(() => {
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, []);

  const { markResult, goBack } = useBackToForm(() => {
    setReport(null);
    showTop();
  });

  const calculate = useCallback(async (a: PersonForm, b: PersonForm) => {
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
      saveInputs(a, b);
      markResult();
      showTop();
    } catch {
      setError("Das hat nicht geklappt. Bitte prüf die Angaben und versuch es noch einmal.");
    } finally {
      setLoading(false);
    }
  }, [markResult, showTop]);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const saved = readInputs();
      if (!saved) return;
      setA(saved.a);
      setB(saved.b);
      // Zurück vom Poster: das Ergebnis wieder zeigen.
      if (window.location.hash === "#ergebnis") void calculate(saved.a, saved.b);
    });
    return () => cancelAnimationFrame(id);
  }, [calculate]);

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
            <ChangeInputButton onClick={goBack} />
            <CoupleResult
              report={report}
              nameA={a.name.trim() || "Du"}
              nameB={b.name.trim() || "Dein Lieblingsmensch"}
            />
            <div className="text-center">
              <ChangeInputButton onClick={goBack} />
            </div>
            <CouplePosterTeaser a={a} b={b} profileA={report.a.profile} profileB={report.b.profile} />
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
                if (canSubmit && !loading) void calculate(a, b);
              }}
            >
              <div className="grid items-start gap-6 md:grid-cols-2">
                <PersonFields legend="Du" form={a} setForm={setA} />
                <PersonFields legend="Dein Lieblingsmensch" form={b} setForm={setB} />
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
