"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BirthDataForm, nightField, nightLabel, StarBackdrop } from "@/components/BirthDataForm";
import { FramedPreview, PosterVersionChoice } from "@/components/PosterVersionChoice";
import { PosterTextChoice } from "@/components/PosterTextChoice";
import { ChangeInputButton } from "@/components/ChangeInputButton";
import { GiftBadge } from "@/components/GiftBadge";
import { PosterPreview } from "@/components/PosterPreview";
import { useBackToForm } from "@/hooks/useBackToForm";
import { useGeoPlaces } from "@/hooks/useGeoPlaces";
import type { AstroProfileResult } from "@/lib/astro/profile";
import { readAstroSession, type StoredPlace } from "@/lib/astro/profile-client-storage";
import { DIGITAL_WITHDRAWAL_CONSENT_TEXT } from "@/lib/digital-withdrawal-consent";
import { posterBirthLine } from "@/lib/poster/layout";
import {
  cleanPosterName,
  cleanPosterText,
  POSTER_NAME_MAX,
  type PosterTextMode,
} from "@/lib/poster/product";
import { posterSignature, posterTextLines } from "@/lib/poster/texts";
import {
  DELIVERY_TIME,
  formatPosterPrice,
  VERSION_FEATURES,
  type PosterFrame,
  type PosterVersion,
} from "@/lib/poster/versions";
import { btnPrimary } from "@/lib/ui";

type Birth = { birthdate: string; birthtime: string; place: StoredPlace };
type Draft = { birth: Birth; name: string; textMode: PosterTextMode; customText: string };

/** Überlebt den Weg zur Bezahlung und zurück, nur in diesem Tab. */
const DRAFT_KEY = "zd:poster:entwurf_v1";

function readDraft(): Draft | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
    return draft?.birth?.place ? draft : null;
  } catch {
    return null;
  }
}

function writeDraft(draft: Draft | null) {
  try {
    if (draft) sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    /* privater Modus */
  }
}

export function PosterStudio({ saleOpen, printOpen }: { saleOpen: boolean; printOpen: boolean }) {
  const [birthdate, setBirthdate] = useState("");
  const [birthtime, setBirthtime] = useState("");
  const [query, setQuery] = useState("");
  const [place, setPlace] = useState<StoredPlace | null>(null);
  const geo = useGeoPlaces(place ? "" : query);

  const [birth, setBirth] = useState<Birth | null>(null);
  const [profile, setProfile] = useState<AstroProfileResult | null>(null);
  const [name, setName] = useState("");
  const [textMode, setTextMode] = useState<PosterTextMode>("vorschlag");
  const [customText, setCustomText] = useState("");
  const [consent, setConsent] = useState(false);
  const [version, setVersionState] = useState<PosterVersion>(printOpen ? "druck" : "datei");
  const [frame, setFrame] = useState<PosterFrame>("schwarz");
  const printed = version !== "datei";
  // Datei und Druck brauchen verschiedene Zustimmungen.
  const setVersion = (v: PosterVersion) => {
    setVersionState(v);
    setConsent(false);
  };
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);

  const { markResult, goBack } = useBackToForm(() => {
    setBirth(null);
    setProfile(null);
    setError(null);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  });

  const load = useCallback(async (b: Birth, scroll: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          date: b.birthdate,
          time: b.birthtime,
          location: { name: b.place.city || b.place.label, lat: b.place.lat, lon: b.place.lon, countryCode: b.place.countryCode },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { profile?: AstroProfileResult };
      if (!res.ok || !data.profile) throw new Error();
      setBirth(b);
      setProfile(data.profile);
      if (scroll) {
        markResult();
        requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      }
    } catch {
      setError("Das hat nicht geklappt. Bitte prüf die Angaben und versuch es noch einmal.");
    } finally {
      setLoading(false);
    }
  }, [markResult]);

  // Wer gerade sein Horoskop berechnet hat, sieht sein Poster sofort.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const draft = readDraft();
      if (draft) {
        setName(draft.name);
        setTextMode(draft.textMode);
        setCustomText(draft.customText);
      }
      const s = draft?.birth ?? readAstroSession();
      if (!s) return;
      setBirthdate(s.birthdate);
      setBirthtime(s.birthtime);
      setPlace(s.place);
      setQuery(s.place.label);
      void load({ birthdate: s.birthdate, birthtime: s.birthtime, place: s.place }, false);
    });
    return () => cancelAnimationFrame(id);
  }, [load]);

  useEffect(() => {
    if (birth) writeDraft({ birth, name, textMode, customText });
  }, [birth, name, textMode, customText]);

  async function buy() {
    if (!birth) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/poster/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, textMode, customText, consent, version, frame, astro: birth }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; message?: string };
      if (!res.ok || !data.url) throw new Error(data.message);
      window.location.assign(data.url);
    } catch (e) {
      setError((e instanceof Error && e.message) || "Bitte versuch es noch einmal.");
      setLoading(false);
    }
  }

  if (!birth || !profile) {
    return (
      <div ref={topRef} className="scroll-mt-32 space-y-4">
        <BirthDataForm
          title="Wessen Himmel soll es sein?"
          intro="Deiner oder der von jemandem, den du beschenken möchtest."
          submitLabel="Mein Poster ansehen"
          birthdate={birthdate}
          onBirthdate={setBirthdate}
          birthtime={birthtime}
          onBirthtime={setBirthtime}
          query={query}
          onQuery={(v) => {
            setQuery(v);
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
          canSubmit={/^\d{4}-\d{2}-\d{2}$/.test(birthdate) && /^\d{2}:\d{2}$/.test(birthtime) && place !== null}
          loading={loading}
          onSubmit={() => place && void load({ birthdate, birthtime, place }, true)}
        />
        {error ? <p role="alert" className="text-base text-red-700">{error}</p> : null}
      </div>
    );
  }

  const birthLine = posterBirthLine(birth.birthdate, birth.birthtime, birth.place.city || birth.place.label);

  return (
    <div ref={topRef} className="scroll-mt-32">
      <section className="relative isolate overflow-hidden rounded-3xl border border-gold/45 bg-night p-5 text-white sm:p-10">
        <StarBackdrop />
        <div className="mb-6">
          <ChangeInputButton onClick={goBack} onNight>
            Geburtsdaten ändern
          </ChangeInputButton>
        </div>
        <div className="grid gap-8 md:grid-cols-2 md:items-start">
          <FramedPreview version={version} frame={frame}>
            <PosterPreview profile={profile} name={cleanPosterName(name)} birthLine={birthLine} text={posterTextLines(textMode, cleanPosterText(customText), profile)} signature={posterSignature(textMode)} />
          </FramedPreview>
          <div className="space-y-6">
            <label className="block">
              <span className={nightLabel}>Welcher Name soll auf das Poster?</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={POSTER_NAME_MAX}
                autoComplete="off"
                placeholder="z. B. Sabine"
                className={nightField}
              />
            </label>
            <PosterTextChoice mode={textMode} onMode={setTextMode} text={customText} onText={setCustomText} />
            <div>
              <GiftBadge>Ideal als Geschenk</GiftBadge>
              {printOpen ? (
                <div className="mt-5">
                  <PosterVersionChoice kind="einzel" version={version} onVersion={setVersion} frame={frame} onFrame={setFrame} />
                </div>
              ) : (
                <p className="mt-4 font-heading text-4xl font-bold">{formatPosterPrice("einzel", "datei")}</p>
              )}
              <ul className="mt-4 space-y-2 text-base leading-7 text-white/90">
                {["Mit deinem Namen, allen Planeten und deinem Text", ...VERSION_FEATURES[version]].map((t) => (
                  <li key={t} className="flex gap-2">
                    <span aria-hidden className="text-gold">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
              {printed ? null : (
                <div className="mt-5 rounded-2xl border border-gold/45 bg-night/70 p-4">
                  <p className="text-base font-semibold text-gold">Zum Selbstausdrucken, kein Versand per Post</p>
                  <p className="mt-1 text-base leading-7 text-white/90">
                    Du bekommst eine Datei. Am schönsten wird sie im Fotoladen oder Copyshop. Zu Hause geht es auch, auf A4
                    dann etwas kleiner.
                  </p>
                </div>
              )}
            </div>
            {saleOpen ? (
              <form
                className="space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  void buy();
                }}
              >
                <label className="flex items-start gap-3 text-sm leading-6 text-white/85">
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 accent-[#f2c14e]"
                  />
                  <span>
                    {printed
                      ? "Ich habe Namen, Geburtsdaten und Text geprüft. Mir ist bekannt, dass das Poster eigens für mich angefertigt wird und deshalb kein Widerrufsrecht besteht."
                      : DIGITAL_WITHDRAWAL_CONSENT_TEXT}
                  </span>
                </label>
                <button type="submit" disabled={loading} className={`${btnPrimary} h-14 w-full text-lg!`}>
                  {loading ? "Einen Moment…" : "Weiter zur Zahlung"}
                </button>
                <p className="text-sm leading-6 text-white/70">
                  {printed ? `Endpreis inklusive Versand innerhalb Deutschlands. Lieferzeit ${DELIVERY_TIME}. ` : "Endpreis. "}
                  Als Kleinunternehmer im Sinne von §&nbsp;19 UStG wird keine Umsatzsteuer ausgewiesen. Es gelten die{" "}
                  <Link href="/agb" className="text-gold underline underline-offset-4">AGB</Link>. Mehr zum{" "}
                  <Link href="/widerruf" className="text-gold underline underline-offset-4">Widerruf</Link>.
                </p>
              </form>
            ) : (
              <p className="rounded-2xl border border-gold/45 bg-night/70 p-5 text-base leading-7">
                Bald kannst du dein Poster hier bestellen.
              </p>
            )}
            {error ? <p role="alert" className="text-base text-red-300">{error}</p> : null}
            <button
              type="button"
              onClick={() => {
                writeDraft(null);
                setProfile(null);
                setBirth(null);
                setBirthdate("");
                setBirthtime("");
                setQuery("");
                setPlace(null);
                setName("");
                setCustomText("");
              }}
              className="min-h-11 text-left text-base font-medium text-gold underline underline-offset-4"
            >
              Poster für jemand anderen
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
