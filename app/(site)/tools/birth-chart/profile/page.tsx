"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { BirthDataForm } from "@/components/BirthDataForm";
import { PosterTeaser } from "@/components/PosterTeaser";
import { HoroscopeEmailCard } from "@/components/HoroscopeEmailCard";
import { ProfileUnlockQueryHandler } from "@/components/ProfileUnlockQueryHandler";
import { PageIntro } from "@/components/PageIntro";
import { btnPrimary } from "@/lib/ui";
import { readUnlockTokenFromBrowser } from "@/lib/profile-unlock-url";
import { AstroProfileDisplay } from "@/components/AstroProfileDisplay";
import {
  hasVollreportUnlocked,
  mergeAstroSession,
  readAstroSession,
  VOLLREPORT_UNLOCK_STORAGE_EVENT,
  type StoredAstroSessionV1,
} from "@/lib/astro/profile-client-storage";
import type { AstroProfileResult } from "@/lib/astro/profile";
import { ASTRO_PROFILE_VERSION } from "@/lib/astro/profile-version";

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

function sessionCanCalculate(s: StoredAstroSessionV1): boolean {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(s.birthdate) &&
    /^\d{2}:\d{2}$/.test(s.birthtime) &&
    Boolean(s.place)
  );
}

function sessionHasChart(s: StoredAstroSessionV1): boolean {
  const profile = s.profile as (AstroProfileResult & { chart?: unknown }) | null | undefined;
  return Boolean(profile && typeof profile === "object" && profile.chart);
}

function normalizedDegrees(deg: number): number {
  let x = deg % 360;
  if (x < 0) x += 360;
  return x;
}

function angularDistance(a: number, b: number): number {
  const d = Math.abs(normalizedDegrees(a) - normalizedDegrees(b));
  return d > 180 ? 360 - d : d;
}

/**
 * Alte Chart-Versionen nutzten MC ≈ ASC + 270° als Platzhalter.
 * Diese erkennen wir und triggern eine Neuberechnung mit echtem MC/IC.
 */
function sessionHasLegacyChartModel(s: StoredAstroSessionV1): boolean {
  const profile = s.profile as
    | (AstroProfileResult & { chart?: { angles?: { asc?: number; mc?: number } } })
    | null
    | undefined;
  const asc = profile?.chart?.angles?.asc;
  const mc = profile?.chart?.angles?.mc;
  if (typeof asc !== "number" || typeof mc !== "number") return false;
  const approxMc = normalizedDegrees(asc + 270);
  return angularDistance(mc, approxMc) < 0.01;
}

/** Mit einem älteren Rechenstand gespeichert: einmal neu berechnen. */
function sessionProfileOutdated(s: StoredAstroSessionV1): boolean {
  const meta = s.profile?.meta as { version?: number } | undefined;
  return meta?.version !== ASTRO_PROFILE_VERSION;
}

export default function BirthChartProfilePage() {
  const [birthdate, setBirthdate] = useState("");
  const [birthtime, setBirthtime] = useState("");
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<Place[]>([]);
  const [place, setPlace] = useState<Place | null>(null);

  const [placesLoading, setPlacesLoading] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profile, setProfile] = useState<AstroProfileResult | null>(null);

  /** null = noch nicht geprüft, false = E-Mail-Schritt fehlt noch. */
  const [vollreportAccess, setVollreportAccess] = useState<boolean | null>(null);
  const [lockedSession, setLockedSession] = useState<StoredAstroSessionV1 | null>(null);
  const restoredRef = useRef(false);
  const autoFetchDone = useRef(false);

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
    if (restoredRef.current) return;
    restoredRef.current = true;
    const s = readAstroSession();
    if (s) {
      setBirthdate(s.birthdate);
      setBirthtime(s.birthtime);
      setQuery(s.place.label);
      setPlace(s.place as Place);
      if (
        s.profile &&
        sessionHasChart(s) &&
        !sessionHasLegacyChartModel(s) &&
        !sessionProfileOutdated(s)
      ) {
        setProfile(s.profile);
      }
    }
    // Mit Link aus der E-Mail entscheidet der ProfileUnlockQueryHandler.
    if (readUnlockTokenFromBrowser()) return;
    // Wer sein Profil vor dem E-Mail-Schritt schon geöffnet hatte, behält es.
    const allowed = hasVollreportUnlocked() || Boolean(s?.profile);
    setLockedSession(allowed ? null : s);
    setVollreportAccess(allowed);
  }, []);

  useEffect(() => {
    function onUnlock(e: Event) {
      const s = readAstroSession();
      const unlocked = (e as CustomEvent<{ unlocked?: boolean }>).detail?.unlocked === true;
      if (!unlocked) {
        setLockedSession(s);
        setVollreportAccess(hasVollreportUnlocked());
        return;
      }
      setVollreportAccess(true);
      if (s && sessionCanCalculate(s)) {
        setBirthdate(s.birthdate);
        setBirthtime(s.birthtime);
        setQuery(s.place.label);
        setPlace(s.place as Place);
        autoFetchDone.current = true;
        void fetchProfileFromSession(s);
      }
    }
    window.addEventListener(VOLLREPORT_UNLOCK_STORAGE_EVENT, onUnlock);
    return () => window.removeEventListener(VOLLREPORT_UNLOCK_STORAGE_EVENT, onUnlock);
  }, []);

  useEffect(() => {
    if (!profile || vollreportAccess !== true) return;
    if (typeof window === "undefined" || window.location.hash !== "#vollreport") {
      return;
    }
    const id = requestAnimationFrame(() => {
      document.getElementById("vollreport")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
    return () => cancelAnimationFrame(id);
  }, [profile, vollreportAccess]);

  useEffect(() => {
    if (vollreportAccess !== true || profile || autoFetchDone.current) return;
    const s = readAstroSession();
    if (
      s &&
      sessionCanCalculate(s) &&
      (!s.profile ||
        !sessionHasChart(s) ||
        sessionHasLegacyChartModel(s) ||
        sessionProfileOutdated(s))
    ) {
      autoFetchDone.current = true;
      void fetchProfileFromSession(s);
    }
  }, [vollreportAccess, profile]);

  async function fetchProfileFromSession(s: StoredAstroSessionV1) {
    setProfileLoading(true);
    setProfileError(null);
    try {
      const res = await fetch("/api/tools/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          date: s.birthdate,
          time: s.birthtime,
          location: {
            name: s.place.city || s.place.label,
            lat: s.place.lat,
            lon: s.place.lon,
            countryCode: s.place.countryCode,
          },
        }),
      });
      const raw = await res.text();
      const parsed = safeJsonParse(raw);
      const data = (parsed && typeof parsed === "object" ? parsed : {}) as {
        profile?: AstroProfileResult;
        message?: string;
      };

      if (!res.ok || !data.profile) {
        throw new Error(
          data.message ||
            `Profil-Berechnung fehlgeschlagen (HTTP ${res.status}).`,
        );
      }
      setProfile(data.profile);
      mergeAstroSession({
        birthdate: s.birthdate,
        birthtime: s.birthtime,
        place: s.place,
        big3: s.big3 ?? null,
        profile: data.profile,
      });
    } catch (e) {
      setProfileError(e instanceof Error ? e.message : "Unbekannter Fehler");
      autoFetchDone.current = false;
    } finally {
      setProfileLoading(false);
    }
  }

  const canCalculate = useMemo(() => {
    return Boolean(
      /^\d{4}-\d{2}-\d{2}$/.test(birthdate) &&
        /^\d{2}:\d{2}$/.test(birthtime) &&
        place,
    );
  }, [birthdate, birthtime, place]);

  async function calculateProfile() {
    if (!place) return;
    setProfileLoading(true);
    setProfileError(null);
    setProfile(null);
    try {
      const res = await fetch("/api/tools/profile", {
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
      const raw = await res.text();
      const parsed = safeJsonParse(raw);
      const data = (parsed && typeof parsed === "object" ? parsed : {}) as {
        profile?: AstroProfileResult;
        message?: string;
      };

      if (!res.ok || !data.profile) {
        throw new Error(
          data.message ||
            `Profil-Berechnung fehlgeschlagen (HTTP ${res.status}).`,
        );
      }
      setProfile(data.profile);
      mergeAstroSession({
        birthdate,
        birthtime,
        place,
        profile: data.profile,
      });
    } catch (e) {
      setProfileError(e instanceof Error ? e.message : "Unbekannter Fehler");
    } finally {
      setProfileLoading(false);
    }
  }

  const showReportOnly = vollreportAccess === true && profile !== null;
  const showVollLoading =
    vollreportAccess === null ||
    (vollreportAccess === true && !profile && profileLoading);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <Suspense fallback={null}>
        <ProfileUnlockQueryHandler />
      </Suspense>
      {vollreportAccess === false ? (
        <>
          <PageIntro
            back={{ href: "/tools/birth-chart", label: "Zum Rechner" }}
            eyebrow="Rechner · Geburtshoroskop"
            title="Dein ganzes Horoskop"
          >
            <p>Alle Planeten und Häuser, kostenlos per E-Mail.</p>
          </PageIntro>
          {lockedSession && sessionCanCalculate(lockedSession) ? (
            <HoroscopeEmailCard
              birthdate={lockedSession.birthdate}
              birthtime={lockedSession.birthtime}
              place={lockedSession.place}
            />
          ) : (
            <Link href="/tools/birth-chart" className={btnPrimary}>
              Zuerst Geburtsdaten eingeben
            </Link>
          )}
        </>
      ) : showReportOnly ? (
        <Link
          href="/tools/birth-chart"
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-night/25 bg-white px-5 text-base font-semibold text-night transition hover:border-night/50"
        >
          <span aria-hidden>←</span> Geburtsdaten ändern
        </Link>
      ) : showVollLoading ? (
        <PageIntro eyebrow="Rechner · Geburtshoroskop" title="Dein astrologisches Profil">
          <p>Dein Profil wird geladen…</p>
        </PageIntro>
      ) : (
      <>
      <PageIntro
        back={{ href: "/tools/birth-chart", label: "Zum Rechner" }}
        eyebrow="Rechner · Geburtshoroskop"
        title="Dein astrologisches Profil"
      >
        <p>
          Dein ganzes Horoskop mit allen Planeten und Häusern. Kostenlos, und
          deine Daten bleiben in diesem Browser gespeichert.
        </p>
      </PageIntro>
      <BirthDataForm
        title="Wann und wo wurdest du geboren?"
        intro="Je genauer die Uhrzeit, desto genauer dein Aszendent."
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
        places={places}
        onPlace={(p) => {
          setPlace(p);
          setQuery(p.label);
          setPlaces([]);
        }}
        placesLoading={placesLoading}
        placesError={placesError}
        canSubmit={canCalculate}
        loading={profileLoading}
        onSubmit={() => void calculateProfile()}
        footer={
          <p className="mt-5 text-base text-white/80">
            Du kennst deine Geburtszeit nicht?{" "}
            <Link href="/tools/birth-chart" className="text-gold underline underline-offset-4">
              Hier geht es ohne Uhrzeit
            </Link>
            .
          </p>
        }
      />
      </>
      )}

      {profileError ? (
        <section className="rounded-3xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300">
          {profileError}
        </section>
      ) : null}

      {profile && vollreportAccess === true ? (
        <AstroProfileDisplay
          profile={profile}
          variant="page"
          posterOffer={
            place ? <PosterTeaser birthdate={birthdate} birthtime={birthtime} place={place} /> : null
          }
        />
      ) : null}
    </div>
  );
}
