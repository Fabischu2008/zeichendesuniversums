"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { nightField, nightLabel, StarBackdrop } from "@/components/BirthDataForm";
import { DateField } from "@/components/DateField";
import { emptyPerson, isComplete, PersonFields, toRequest, type PersonForm } from "@/components/PersonFields";
import { ChangeInputButton } from "@/components/ChangeInputButton";
import { GiftBadge } from "@/components/GiftBadge";
import { PhotoCropper } from "@/components/PhotoCropper";
import { PosterCanvas } from "@/components/PosterPreview";
import { FramedPreview, PosterVersionChoice } from "@/components/PosterVersionChoice";
import { PosterTextChoice } from "@/components/PosterTextChoice";
import { useBackToForm } from "@/hooks/useBackToForm";
import type { AstroProfileResult } from "@/lib/astro/profile";
import { DIGITAL_WITHDRAWAL_CONSENT_TEXT } from "@/lib/digital-withdrawal-consent";
import { readCoupleDraft, readCouplePhoto, writeCoupleDraft, writeCouplePhoto } from "@/lib/poster/couple-draft";
import { coupleGiftLabel } from "@/lib/poster/gift";
import { buildCoupleShapes, posterSinceLine } from "@/lib/poster/layout";
import {
  cleanPosterName,
  cleanPosterText,
  PHOTO_KEEP_DAYS,
  POSTER_NAME_MAX,
  type PosterTextMode,
} from "@/lib/poster/product";
import { coupleTextLines, posterSignature } from "@/lib/poster/texts";
import {
  DELIVERY_TIME,
  formatPosterPrice,
  VERSION_FEATURES,
  type PosterFrame,
  type PosterVersion,
} from "@/lib/poster/versions";
import { btnPrimary } from "@/lib/ui";

type Profiles = { a: AstroProfileResult; b: AstroProfileResult };

export function CouplePosterStudio({
  saleOpen,
  photoReady,
  printOpen,
}: {
  saleOpen: boolean;
  photoReady: boolean;
  printOpen: boolean;
}) {
  const [a, setA] = useState<PersonForm>(emptyPerson);
  const [b, setB] = useState<PersonForm>(emptyPerson);
  const [profiles, setProfiles] = useState<Profiles | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [withPhoto, setWithPhoto] = useState(photoReady);
  const [since, setSince] = useState("");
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
  const [photoConsent, setPhotoConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const topRef = useRef<HTMLElement | null>(null);

  const { markResult, goBack } = useBackToForm(() => {
    setProfiles(null);
    setError(null);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  });

  const load = useCallback(async (personA: PersonForm, personB: PersonForm, scroll: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/synastry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ a: toRequest(personA), b: toRequest(personB) }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        a?: { profile?: AstroProfileResult };
        b?: { profile?: AstroProfileResult };
      };
      if (!res.ok || !data.a?.profile || !data.b?.profile) throw new Error();
      setProfiles({ a: data.a.profile, b: data.b.profile });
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

  // Aus der Paaranalyse oder nach abgebrochener Bezahlung geht es ohne neue Eingabe weiter.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const draft = readCoupleDraft();
      if (!draft) return;
      setA(draft.a);
      setB(draft.b);
      setSince(draft.since);
      setTextMode(draft.textMode);
      setCustomText(draft.customText);
      if (photoReady) setPhoto(readCouplePhoto());
      if (isComplete(draft.a) && isComplete(draft.b)) void load(draft.a, draft.b, false);
    });
    return () => cancelAnimationFrame(id);
  }, [load, photoReady]);

  useEffect(() => {
    if (profiles) writeCoupleDraft({ a, b, since, textMode, customText });
  }, [profiles, a, b, since, textMode, customText]);

  function changePhoto(next: string | null) {
    setPhoto(next);
    setWithPhoto(next !== null);
    setPhotoConsent(false);
    setError(null);
    writeCouplePhoto(next);
  }

  const names = Boolean(cleanPosterName(a.name) && cleanPosterName(b.name));

  async function buy() {
    setLoading(true);
    setError(null);
    try {
      const birth = (p: PersonForm) => ({ birthdate: p.birthdate, birthtime: p.birthtime, place: p.place });
      const res = await fetch("/api/poster/paar", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          a: birth(a),
          b: birth(b),
          nameA: a.name,
          nameB: b.name,
          since,
          textMode,
          customText,
          photo,
          photoConsent,
          consent,
          version,
          frame,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; message?: string };
      if (!res.ok || !data.url) throw new Error(data.message);
      window.location.assign(data.url);
    } catch (e) {
      setError((e instanceof Error && e.message) || "Bitte versuch es noch einmal.");
      setLoading(false);
    }
  }

  if (!profiles) {
    const ready = isComplete(a) && isComplete(b) && names;
    return (
      <section ref={topRef} className="relative isolate scroll-mt-32 overflow-hidden rounded-3xl border border-gold/45 bg-night p-4 pt-6 text-white sm:p-10">
        <StarBackdrop />
        <div className="px-2 sm:px-0">
          <h2 className="text-balance text-3xl font-semibold tracking-tight">Für wen ist das Poster?</h2>
          <p className="mt-2 text-base leading-7 text-white/85">
            Für euch zwei oder für ein Paar, das ihr beschenken möchtet.
          </p>
        </div>
        <form
          className="mt-7 space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (ready && !loading) void load(a, b, true);
          }}
        >
          <div className="grid items-start gap-6 md:grid-cols-2">
            <PersonFields legend="Person 1" form={a} setForm={setA} nameRequired />
            <PersonFields legend="Person 2" form={b} setForm={setB} nameRequired />
          </div>
          <button type="submit" disabled={!ready || loading} className={`${btnPrimary} h-14 w-full text-lg!`}>
            {loading ? "Der Himmel wird berechnet…" : "Unser Poster ansehen"}
          </button>
          {error ? <p role="alert" className="text-base text-red-300">{error}</p> : null}
        </form>
      </section>
    );
  }

  const nameInput = (label: string, form: PersonForm, setForm: typeof setA) => (
    <label className="block min-w-0">
      <span className={nightLabel}>{label}</span>
      <input
        value={form.name}
        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        maxLength={POSTER_NAME_MAX}
        autoComplete="off"
        className={nightField}
      />
    </label>
  );

  return (
    <div>
      <section ref={topRef} className="scroll-mt-32 relative isolate overflow-hidden rounded-3xl border border-gold/45 bg-night p-5 text-white sm:p-10">
        <StarBackdrop />
        <div className="mb-6">
          <ChangeInputButton onClick={goBack} onNight>
            Geburtsdaten ändern
          </ChangeInputButton>
        </div>
        <div className="grid gap-8 md:grid-cols-2 md:items-start">
          <FramedPreview version={version} frame={frame}>
            <PosterCanvas
              label={`Vorschau: Paarposter für ${cleanPosterName(a.name)} und ${cleanPosterName(b.name)}`}
              photo={photo}
              shapes={buildCoupleShapes({
                a: { profile: profiles.a, name: cleanPosterName(a.name) },
                b: { profile: profiles.b, name: cleanPosterName(b.name) },
                withPhoto,
                text: coupleTextLines(textMode, cleanPosterText(customText), profiles.a, profiles.b),
                signature: posterSignature(textMode, true),
                sinceLine: posterSinceLine(since),
              })}
            />
          </FramedPreview>
          <div className="space-y-7">
            {photoReady ? (
              <div>
                <p className={nightLabel}>Euer Foto (freiwillig)</p>
                <PhotoCropper photo={photo} onPhoto={changePhoto} />
                {photo ? null : (
                  <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-base">
                    <input
                      type="checkbox"
                      checked={!withPhoto}
                      onChange={(e) => setWithPhoto(!e.target.checked)}
                      className="h-6 w-6 shrink-0 accent-[#f2c14e]"
                    />
                    Lieber ohne Foto
                  </label>
                )}
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              {nameInput("Name 1", a, setA)}
              {nameInput("Name 2", b, setB)}
            </div>
            <DateField
              label="Zusammen seit (freiwillig)"
              value={since}
              onChange={setSince}
              fieldClassName={nightField}
              labelClassName={nightLabel}
            />
            <PosterTextChoice
              mode={textMode}
              onMode={setTextMode}
              text={customText}
              onText={setCustomText}
              couple
            />
            <div>
              <GiftBadge>{coupleGiftLabel()}</GiftBadge>
              {printOpen ? (
                <div className="mt-5">
                  <PosterVersionChoice kind="paar" version={version} onVersion={setVersion} frame={frame} onFrame={setFrame} />
                </div>
              ) : (
                <p className="mt-4 font-heading text-4xl font-bold">{formatPosterPrice("paar", "datei")}</p>
              )}
              <ul className="mt-4 space-y-2 text-base leading-7 text-white/90">
                {["Mit eurem Foto und euren Namen", "Beide Geburtshimmel auf einem Bild", ...VERSION_FEATURES[version]].map((t) => (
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
                  if (!names) setError("Bitte gib beide Namen ein.");
                  else if (withPhoto && !photo) setError("Wähle noch euer Foto aus oder setz das Häkchen bei „Lieber ohne Foto“.");
                  else void buy();
                }}
              >
                {photo ? (
                  <label className="flex items-start gap-3 text-sm leading-6 text-white/85">
                    <input
                      type="checkbox"
                      required
                      checked={photoConsent}
                      onChange={(e) => setPhotoConsent(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[#f2c14e]"
                    />
                    <span>
                      Ich darf dieses Foto verwenden, und die Menschen darauf sind einverstanden. Es wird nur für dieses
                      Poster gespeichert und nach {PHOTO_KEEP_DAYS} Tagen automatisch gelöscht.
                    </span>
                  </label>
                ) : null}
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
                  Als Kleinunternehmer im Sinne von §&nbsp;19 UStG wird keine Umsatzsteuer ausgewiesen. Es
                  gelten die <Link href="/agb" className="text-gold underline underline-offset-4">AGB</Link>. Mehr zum{" "}
                  <Link href="/widerruf" className="text-gold underline underline-offset-4">Widerruf</Link> und zum{" "}
                  <Link href="/datenschutz" className="text-gold underline underline-offset-4">Datenschutz</Link>.
                </p>
              </form>
            ) : (
              <p className="rounded-2xl border border-gold/45 bg-night/70 p-5 text-base leading-7">
                Bald könnt ihr euer Poster hier bestellen.
              </p>
            )}
            {error ? <p role="alert" className="text-base text-red-300">{error}</p> : null}
            <button
              type="button"
              onClick={() => {
                writeCoupleDraft(null);
                changePhoto(null);
                setWithPhoto(photoReady);
                setA(emptyPerson);
                setB(emptyPerson);
                setSince("");
                setCustomText("");
                setProfiles(null);
              }}
              className="min-h-11 text-left text-base font-medium text-gold underline underline-offset-4"
            >
              Poster für ein anderes Paar
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
