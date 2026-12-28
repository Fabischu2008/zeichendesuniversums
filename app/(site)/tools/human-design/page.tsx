"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageIntro } from "@/components/PageIntro";
import { HumanDesignBodygraph } from "@/components/HumanDesignBodygraph";
import { ToolFooterCta } from "@/components/ToolFooterCta";
import {
  labelHumanDesign,
  type HumanDesignAuthority,
  type HumanDesignGuidance,
  type HumanDesignResult,
  type HumanDesignType,
} from "@/lib/tools/human-design";
import { btnPrimary, card, eyebrow, sectionCard, eyebrowOnNight, inlineLink, choiceButton } from "@/lib/ui";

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

const TYPE_COPY: Record<HumanDesignType, { hero: string; card: string }> = {
  Generator: {
    hero: "Deine Energie hält, wenn du auf das reagierst, was dich wirklich anspricht. Ein klares Ja aus dem Körper zeigt, worauf du dich einlässt.",
    card: "Ausdauernde Lebensenergie. Sie kommt in Fluss, sobald etwas von außen dich anspricht.",
  },
  "Manifesting Generator": {
    hero: "Du reagierst und gehst dann schnell, oft auf mehreren Wegen. Sag den Menschen Bescheid, bevor du die Richtung wechselst.",
    card: "Schnelle, vielseitige Energie. Erst die Reaktion, dann der Schritt, und die anderen wissen Bescheid.",
  },
  Projector: {
    hero: "Du siehst, wie Energie bei anderen sinnvoll fließt. Warte auf die Einladung, bevor du führst oder korrigierst.",
    card: "Klarer Blick für Menschen und Abläufe. Dein Beitrag wirkt, wenn er erbeten ist.",
  },
  Manifestor: {
    hero: "Du setzt Dinge in Bewegung. Informiere die Menschen, die dein Schritt berührt, dann bleibt der Weg frei.",
    card: "Impuls zum Anfangen. Informieren schützt den Frieden um dich herum.",
  },
  Reflector: {
    hero: "Du nimmst dein Umfeld wie ein Spiegel wahr. Große Entscheidungen reifen über einen Mondzyklus.",
    card: "Offen für den Ort und die Menschen. Was bleibt, zeigt sich über die Zeit.",
  },
};

const PROFILE_LINES: Record<number, { name: string; text: string }> = {
  1: {
    name: "Untersucher",
    text: "Du brauchst ein sicheres Fundament, bevor du dich festlegst.",
  },
  2: {
    name: "Naturtalent",
    text: "Manches kannst du, ohne es zu erklären. Rückzug hält diese Gabe klar.",
  },
  3: {
    name: "Experiment",
    text: "Du lernst über Versuch und Irrtum. Was nicht trägt, ist eine Information.",
  },
  4: {
    name: "Netzwerk",
    text: "Deine Chancen kommen über Menschen, die dich schon kennen.",
  },
  5: {
    name: "Projektion",
    text: "Andere sehen Lösungen in dir. Prüfe, welche Erwartung wirklich zu dir passt.",
  },
  6: {
    name: "Vorbild",
    text: "Mit der Zeit wirst du zum Beispiel, durch dein Leben und nicht durch Vorsatz.",
  },
};

const AUTHORITY_COPY: Record<HumanDesignAuthority, string> = {
  Emotional:
    "Klarheit kommt, wenn die Gefühlswelle durch ist. Triff nichts Wichtiges im Hoch oder im Tief.",
  Sacral: "Der Bauch antwortet im Moment, oft als Laut oder Körpergefühl. Ein klares Ja oder Nein reicht.",
  Splenic: "Die Milz spricht leise und nur einmal. Achte auf das erste, spontane Gespür.",
  Ego: "Der Wille zeigt, was dir die Anstrengung wert ist. Versprich nur, was du wirklich tragen willst.",
  "Self-Projected": "Sprich es aus. In deiner eigenen Stimme hörst du, was sich richtig anfühlt.",
  Mental: "Dein Körper gibt kein festes Signal. Sprich es mit Menschen durch, denen du vertraust, und achte auf den Ort.",
  Lunar: "Warte einen Mondzyklus. Die Umgebung spiegelt dir, was bleibt.",
};

const STRATEGY_COPY: Record<HumanDesignType, string> = {
  Generator: "Nicht aus dem Kopf starten. Erst kommt das Signal von außen, dann deine Antwort.",
  "Manifesting Generator":
    "Reagiere auf das, was dich packt, sag kurz Bescheid und korrigiere den Kurs, wenn es kippt.",
  Projector: "Warte, bis deine Sicht gebraucht wird. Ohne Einladung verpufft der Einsatz.",
  Manifestor: "Bevor du losgehst, informiere die Menschen, die es betrifft.",
  Reflector: "Lass große Fragen über einen Mondzyklus liegen und schau, was sich wiederholt.",
};

const SIGNATURE_COPY: Record<string, string> = {
  Zufriedenheit: "Dieses Gefühl zeigt, dass du auf das Richtige reagiert hast.",
  Erfolg: "Erfolg heißt hier: gesehen werden und den passenden Beitrag leisten.",
  Frieden: "Frieden stellt sich ein, wenn dein Impuls den Weg nicht gegen andere erzwingen muss.",
  Überraschung: "Überraschung ist das Zeichen, dass du dem Leben seinen Lauf gelassen hast.",
};

const NOT_SELF_COPY: Record<string, string> = {
  Frustration: "Sie kommt, wenn du startest, ohne dass etwas von außen dich gerufen hat.",
  Verbitterung: "Sie entsteht, wenn du gibst, ohne eingeladen worden zu sein.",
  Wut: "Sie zeigt Widerstand, oft weil andere deinen Schritt nicht kannten.",
  Enttäuschung: "Sie kommt, wenn du dich zu früh festlegst oder am falschen Ort bleibst.",
};

const DEFINITION_COPY: Record<string, string> = {
  "No Definition":
    "Kein Zentrum ist fest definiert. Du nimmst auf, was um dich herum geschieht.",
  "Single Definition":
    "Deine definierten Zentren hängen zusammen. Du nimmst dich meist als ein Stück wahr.",
  "Split Definition":
    "Deine definierten Bereiche bilden zwei Gruppen. Begegnung mit anderen schließt die Lücke oft.",
  "Triple Split Definition":
    "Deine definierten Bereiche bilden drei Gruppen. Verschiedene Menschen und Orte helfen dir, alles zu verbinden.",
  "Quadruple Split Definition":
    "Deine definierten Bereiche bilden vier Gruppen. Du brauchst Zeit, bis alle Teile zusammenfinden.",
};

type Clock = "summer" | "winter";

function profileCopy(profile: string): { title: string; text: string } {
  const [rawA, rawB] = profile.split("/");
  const left = PROFILE_LINES[Number(rawA)];
  const right = PROFILE_LINES[Number(rawB)];
  const title = [left?.name, right?.name].filter(Boolean).join(" / ");
  return {
    title: title ? `${profile} · ${title}` : profile,
    text: [left?.text, right?.text].filter(Boolean).join(" "),
  };
}

function ExplainCard({
  label,
  value,
  text,
}: {
  label: string;
  value: string;
  text: string;
}) {
  return (
    <article className={card}>
      <p className={eyebrow}>{label}</p>
      <p className="mt-2 text-lg font-semibold tracking-tight">{value}</p>
      <p className="mt-2 text-sm leading-6 text-black/70">{text}</p>
    </article>
  );
}

function DetailItem({ label, value, text }: { label: string; value: string; text: string }) {
  return (
    <div className="rounded-2xl border border-black/5 bg-white px-4 py-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-ink">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
      <p className="mt-1 text-sm leading-6 text-black/65">{text}</p>
    </div>
  );
}

function GuidanceList({ guidance }: { guidance: HumanDesignGuidance }) {
  const columns = [
    { title: "Heute", items: guidance.today },
    { title: "Diese Woche", items: guidance.week },
    { title: "Lieber lassen", items: guidance.avoid },
  ];
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {columns.map((column) => (
        <div key={column.title} className="rounded-2xl border border-black/5 bg-white p-4">
          <p className={eyebrow}>{column.title}</p>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-black/75">
            {column.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function ResultView({
  result,
  birthdate,
  birthtime,
  placeLabel,
}: {
  result: HumanDesignResult;
  birthdate: string;
  birthtime: string;
  placeLabel: string;
}) {
  const type = result.profileData.core.type;
  const typeLabel = labelHumanDesign(type);
  const profile = profileCopy(result.profileData.core.profile);
  const authority = result.profileData.core.authority;
  const definedCenters =
    result.profileData.mechanics.definedCenters.map(labelHumanDesign).join(", ") || "keine";
  const openCenters =
    result.profileData.mechanics.openCenters.map(labelHumanDesign).join(", ") || "keine";
  const personality = result.activations.personality;
  const design = result.activations.design;

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-8">
        <p className={eyebrowOnNight}>Dein Typ</p>
        <h2 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">{typeLabel}</h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-white/85">{TYPE_COPY[type].hero}</p>
        <p className="mt-4 text-sm text-lilac">
          {birthdate.split("-").reverse().join(".")}, {birthtime} Uhr Ortszeit · {placeLabel}
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <ExplainCard label="Typ" value={typeLabel} text={TYPE_COPY[type].card} />
        <ExplainCard label="Profil" value={profile.title} text={profile.text} />
        <ExplainCard
          label="Autorität"
          value={labelHumanDesign(authority)}
          text={AUTHORITY_COPY[authority]}
        />
        <ExplainCard
          label="Strategie"
          value={result.profileData.core.strategy}
          text={STRATEGY_COPY[type]}
        />
        <ExplainCard
          label="Signatur"
          value={result.profileData.core.signature}
          text={SIGNATURE_COPY[result.profileData.core.signature] ?? ""}
        />
        <ExplainCard
          label="Nicht-Selbst"
          value={result.profileData.core.notSelfTheme}
          text={NOT_SELF_COPY[result.profileData.core.notSelfTheme] ?? ""}
        />
      </section>

      <section className={sectionCard}>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Bodygraph</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-black/65">
          Definierte Zentren sind farbig gefüllt, offene bleiben
          weiß. Dunkel ist die Persönlichkeit, Gold das Design. Ein gestreiftes Tor
          trägt beide Seiten.
        </p>
        <div className="mt-6">
          <HumanDesignBodygraph
            definedCenters={result.profileData.mechanics.definedCenters}
            channels={result.profileData.mechanics.channels}
            gates={result.profileData.mechanics.gates}
            personalityGates={result.personalityGates}
            designGates={result.designGates}
            personality={result.activations.personality}
            design={result.activations.design}
          />
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <ExplainCard
            label="Definition"
            value={labelHumanDesign(result.profileData.mechanics.definition)}
            text={DEFINITION_COPY[result.profileData.mechanics.definition]}
          />
          <div className={`${card} space-y-4`}>
            <div>
              <p className={eyebrow}>Definierte Zentren</p>
              <p className="mt-2 text-sm leading-6">{definedCenters}</p>
            </div>
            <div>
              <p className={eyebrow}>Offene Zentren</p>
              <p className="mt-2 text-sm leading-6">{openCenters}</p>
            </div>
          </div>
        </div>
        {result.profileData.mechanics.channels.length > 0 ? (
          <p className="mt-4 text-sm leading-6 text-black/65">
            Aktive Kanäle: {result.profileData.mechanics.channels.join(", ")}
          </p>
        ) : (
          <p className="mt-4 text-sm leading-6 text-black/65">Keine aktiven Kanäle.</p>
        )}
      </section>

      <section className={sectionCard}>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Planeten-Aktivierungen
        </h2>
        <p className="mt-1 text-sm leading-6 text-black/65">
          Tor und Linie. Persönlichkeit ist die bewusste Seite, Design die unbewusste.
        </p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-separate border-spacing-0 text-left text-sm">
            <thead>
              <tr className="text-[11px] uppercase tracking-normal text-black/65 sm:text-xs sm:tracking-[0.14em]">
                <th className="border-b border-black/10 px-1.5 py-2 sm:px-3 font-semibold">Planet</th>
                <th className="border-b border-black/10 px-1.5 py-2 sm:px-3 font-semibold text-violet-700">
                  Persönlichkeit
                </th>
                <th className="border-b border-black/10 px-1.5 py-2 sm:px-3 font-semibold text-[#241338]">
                  Design
                </th>
              </tr>
            </thead>
            <tbody>
              {personality.map((row, index) => {
                const designRow = design[index];
                return (
                  <tr key={row.name}>
                    <th className="border-b border-black/5 px-1.5 py-2.5 sm:px-3 font-medium">{row.name}</th>
                    <td className="border-b border-black/5 px-1.5 py-2.5 sm:px-3 tabular-nums text-violet-800">
                      {row.gate}.{row.line}
                    </td>
                    <td className="border-b border-black/5 px-1.5 py-2.5 sm:px-3 tabular-nums">
                      {designRow ? `${designRow.gate}.${designRow.line}` : "–"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className={sectionCard}>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Weitere Ebenen</h2>
        <p className="mt-1 text-sm leading-6 text-black/65">
          Abgeleitet aus Sonne, Erde und Mondknoten. Dafür muss die Geburtszeit genau sein. Sie ergänzen Typ und Autorität.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <DetailItem
            label="Inkarnationskreuz"
            value={result.profileData.advanced.incarnationCross}
            text="Das Kreuz aus Sonne und Erde, einmal bewusst und einmal als Design."
          />
          <DetailItem
            label="Thema"
            value={result.profileData.advanced.incarnationTheme}
            text="Sonnenzeichen und die beiden bewussten Tore von Sonne und Erde."
          />
          <DetailItem
            label="Verdauung"
            value={result.profileData.advanced.digestion}
            text="Wie du Information und Nahrung am leichtesten aufnimmst."
          />
          <DetailItem
            label="Umgebung"
            value={result.profileData.advanced.environment}
            text="Die Art von Ort, an dem du klarer wirst."
          />
          <DetailItem
            label="Motivation"
            value={result.profileData.advanced.motivation}
            text="Der innere Antrieb hinter deinen Fragen."
          />
          <DetailItem
            label="Perspektive"
            value={result.profileData.advanced.perspective}
            text="Der Blickwinkel, aus dem du Situationen liest."
          />
          <DetailItem
            label="Wahrnehmung"
            value={result.profileData.advanced.cognition}
            text="Der Sinn, über den du am zuverlässigsten erkennst."
          />
        </div>
      </section>

      <section className={sectionCard}>
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
          Impulse für den Alltag
        </h2>
        <p className="mt-1 text-sm leading-6 text-black/65">
          Kurze Hinweise aus Typ und Autorität, kein Fahrplan.
        </p>
        <div className="mt-5">
          <GuidanceList guidance={result.profileData.guidance} />
        </div>
      </section>
    </div>
  );
}

export default function HumanDesignToolPage() {
  const [birthdate, setBirthdate] = useState("");
  const [birthtime, setBirthtime] = useState("");
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [place, setPlace] = useState<Place | null>(null);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<HumanDesignResult | null>(null);
  /** Gesetzt, wenn es die Uhrzeit wegen der Zeitumstellung zweimal gab. */
  const [doubledHour, setDoubledHour] = useState<Clock | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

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
          throw new Error(data.message || `Autocomplete nicht verfügbar (HTTP ${res.status}).`);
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
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [result]);

  const canCalculate = useMemo(
    () =>
      Boolean(
        /^\d{4}-\d{2}-\d{2}$/.test(birthdate) &&
          /^\d{2}:\d{2}$/.test(birthtime) &&
          place,
      ),
    [birthdate, birthtime, place],
  );

  async function calculate(clock?: Clock) {
    if (!place) return;
    setLoading(true);
    setError(null);
    if (!clock) setResult(null);

    try {
      const res = await fetch("/api/tools/human-design", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          date: birthdate,
          time: birthtime,
          ...(clock ? { clock } : {}),
          location: {
            name: place.city || place.label,
            lat: place.lat,
            lon: place.lon,
            countryCode: place.countryCode,
          },
        }),
      });
      const raw = await res.text();
      const parsed = safeJsonParse(raw);
      const data = (parsed && typeof parsed === "object" ? parsed : {}) as {
        result?: HumanDesignResult;
        meta?: { doubledHour?: Clock | null };
        message?: string;
      };
      if (!res.ok || !data.result) {
        throw new Error(data.message || `Berechnung fehlgeschlagen (HTTP ${res.status}).`);
      }
      setResult(data.result);
      setDoubledHour(data.meta?.doubledHour ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unbekannter Fehler");
    } finally {
      setLoading(false);
    }
  }

  const selectedLabel = place
    ? `${place.city || place.label}, ${place.countryCode || place.country}`
    : "Ort wählen";

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <PageIntro
        back={{ href: "/tools", label: "Zur Themenwahl" }}
        eyebrow="Rechner · Human Design"
        title="Dein Human Design"
      >
        <p>
          Human Design zeigt dir, wie du gute Entscheidungen triffst und woher du
          deine Kraft nimmst. Du brauchst Datum, Uhrzeit und Ort deiner Geburt.
        </p>
      </PageIntro>

      <section className={sectionCard}>
        <h2 className="text-lg font-semibold tracking-tight">
          Geburtsdaten
        </h2>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm font-medium">Geburtsdatum</span>
            <input
              value={birthdate}
              onChange={(e) => {
                setBirthdate(e.target.value);
                setResult(null);
              }}
              type="date"
              className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm dark:border-white/15 dark:bg-black/20"
            />
          </label>
          <label className="space-y-2">
            <span className="text-sm font-medium">Geburtszeit</span>
            <input
              value={birthtime}
              onChange={(e) => {
                setBirthtime(e.target.value);
                setResult(null);
              }}
              type="time"
              className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm dark:border-white/15 dark:bg-black/20"
            />
          </label>
        </div>

        <div className="mt-5">
          <label className="space-y-2">
            <span className="text-sm font-medium">Geburtsort</span>
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPlace(null);
                setResult(null);
              }}
              placeholder="z. B. Berlin"
              className="h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none focus:border-black/30 dark:border-white/15 dark:bg-black/20 dark:focus:border-white/30"
            />
          </label>

          {placesError ? (
            <p className="mt-2 text-sm text-red-600 dark:text-red-400">{placesError}</p>
          ) : null}
          {placesLoading ? (
            <p className="mt-2 text-sm text-black/60 dark:text-white/60">Suche Orte…</p>
          ) : null}

          {place ? (
            <div className="mt-3 rounded-2xl border border-violet-500/20 bg-violet-500/10 p-3 text-sm text-violet-900 dark:text-violet-200">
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
        <p className="mt-4 text-sm text-black/65">
          Ohne Geburtszeit geht es hier leider nicht. Dein{" "}
          <Link href="/tools/birth-chart" className={inlineLink}>
            Horoskop
          </Link>{" "}
          kannst du aber auch ohne Uhrzeit berechnen.
        </p>

        <button
          type="button"
          disabled={!canCalculate || loading}
          onClick={() => void calculate()}
          className={`${btnPrimary} mt-8 w-full`}
        >
          {loading ? "Berechne…" : "Human Design berechnen"}
        </button>
      </section>

      <section
        ref={resultRef}
        aria-live="polite"
        className="scroll-mt-24 space-y-6"
      >
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : null}

        {result ? (
          <div className="space-y-8">
            {doubledHour ? (
              <div className="rounded-3xl border border-gold-ink/20 bg-gold/10 p-6">
                <p className="font-heading text-lg font-semibold">
                  Diese Uhrzeit gab es zweimal
                </p>
                <p className="mt-2 text-base leading-7 text-black/75">
                  In dieser Nacht wurde die Uhr zurückgestellt. Gerade rechnen
                  wir mit der{" "}
                  {doubledHour === "summer"
                    ? "Sommerzeit, also vor der Umstellung"
                    : "Winterzeit, also nach der Umstellung"}
                  . Du weißt es genauer? Dann wähle hier.
                </p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  {(
                    [
                      ["summer", "Vor der Umstellung"],
                      ["winter", "Nach der Umstellung"],
                    ] as const
                  ).map(([clock, label]) => (
                    <button
                      key={clock}
                      type="button"
                      aria-pressed={doubledHour === clock}
                      disabled={loading}
                      onClick={() => void calculate(clock)}
                      className={`${choiceButton(doubledHour === clock)} text-base font-semibold`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <ResultView
              result={result}
              birthdate={birthdate}
              birthtime={birthtime}
              placeLabel={selectedLabel}
            />
          </div>
        ) : (
          <p className="rounded-2xl border border-black/10 bg-white/80 p-5 text-sm text-black/65 dark:border-white/10 dark:bg-white/5 dark:text-white/65">
            Trag deine Geburtsdaten ein und berechne dein Design, um den
            vollständigen Report zu sehen.
          </p>
        )}
      </section>

      <ToolFooterCta />
    </div>
  );
}
