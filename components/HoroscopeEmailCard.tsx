"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  hasVollreportUnlocked,
  setVollreportUnlocked,
  type StoredPlace,
} from "@/lib/astro/profile-client-storage";
import { btnPrimary, nightCard } from "@/lib/ui";

const PROFILE_PATH = "/tools/birth-chart/profile#vollreport";

/** Das ganze Horoskop kommt per E-Mail. Sonne, Mond und Aszendent sind vorher schon sichtbar. */
export function HoroscopeEmailCard({
  birthdate,
  birthtime,
  place,
}: {
  birthdate: string;
  birthtime: string;
  place: StoredPlace;
}) {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "direct">("idle");
  const [error, setError] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setUnlocked(hasVollreportUnlocked()));
    return () => cancelAnimationFrame(id);
  }, []);

  const statusRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (status === "sent" || status === "direct") {
      statusRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [status]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/email/horoscope", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, firstName, website, newsletter, birthdate, birthtime, place }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        sent?: boolean;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Das hat nicht geklappt. Bitte versuch es noch einmal.");
      }
      if (data.sent) {
        setStatus("sent");
      } else {
        // Versand gestört: niemand soll mit leeren Händen dastehen.
        setVollreportUnlocked(true);
        setStatus("direct");
      }
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Bitte versuch es noch einmal.");
    }
  }

  if (status === "sent") {
    return (
      <section ref={statusRef} className={`${nightCard} scroll-mt-24`} role="status">
        <h3 className="text-2xl font-semibold tracking-tight">Dein Horoskop ist unterwegs ✨</h3>
        <p className="mt-3 text-base leading-7 text-white/85">
          Schau in dein Postfach: <strong className="break-all">{email}</strong>. Nichts da? Dann sieh
          bitte auch im Spam-Ordner nach.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-4 min-h-11 text-left text-base font-medium text-gold underline underline-offset-4"
        >
          Adresse ändern oder noch einmal schicken
        </button>
      </section>
    );
  }

  if (status === "direct") {
    return (
      <section ref={statusRef} className={`${nightCard} scroll-mt-24`} role="status">
        <h3 className="text-2xl font-semibold tracking-tight">Dein Horoskop ist fertig</h3>
        <p className="mt-3 text-base leading-7 text-white/85">
          Der Versand klappt gerade nicht. Damit du nicht warten musst, kannst du es direkt öffnen.
        </p>
        <Link href={PROFILE_PATH} className={`${btnPrimary} mt-5 w-full sm:w-auto`}>
          Mein ganzes Horoskop öffnen
        </Link>
      </section>
    );
  }

  return (
    <section className={nightCard}>
      <h3 className="text-2xl font-semibold tracking-tight">Das war erst der Anfang</h3>
      <p className="mt-3 text-base leading-7 text-white/85">
        Dein ganzes Horoskop zeigt dir alle Planeten und Häuser. Du bekommst es kostenlos per E-Mail,
        zum Lesen und zum Herunterladen.
      </p>
      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <label className="block">
          <span className="text-base font-medium">Wie heißt du? (freiwillig)</span>
          <input
            name="given-name"
            autoComplete="given-name"
            maxLength={24}
            placeholder="Dein Vorname"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="mt-2 h-13 w-full rounded-2xl border border-white/20 bg-white px-4 text-base text-black outline-none placeholder:text-black/45 focus:border-gold"
          />
        </label>
        <label className="block">
          <span className="text-base font-medium">Wohin darf es gehen?</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder="du@beispiel.de"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 h-13 w-full rounded-2xl border border-white/20 bg-white px-4 text-base text-black outline-none placeholder:text-black/45 focus:border-gold"
          />
        </label>
        <div aria-hidden className="hidden">
          <input
            tabIndex={-1}
            autoComplete="off"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        <label className="flex cursor-pointer items-start gap-3 text-base leading-6 text-white/85">
          <input
            type="checkbox"
            checked={newsletter}
            onChange={(e) => setNewsletter(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[#f2c14e]"
          />
          <span>
            Ich möchte auch Neuigkeiten und Angebote zu meinem Sternzeichen per E-Mail bekommen.
            Freiwillig und jederzeit abbestellbar.
          </span>
        </label>
        <button type="submit" disabled={status === "loading"} className={`${btnPrimary} w-full`}>
          {status === "loading" ? "Wird verschickt…" : "Schick mir mein Horoskop"}
        </button>
        {error ? (
          <p role="alert" className="text-base text-red-300">
            {error}
          </p>
        ) : null}
        <p className="text-sm leading-6 text-white/70">
          Wie deine Daten geschützt sind, steht in der{" "}
          <Link href="/datenschutz" className="text-gold underline underline-offset-4">
            Datenschutzerklärung
          </Link>
          .
        </p>
      </form>
      {unlocked ? (
        <Link href={PROFILE_PATH} className="mt-4 inline-block text-base font-medium text-gold underline underline-offset-4">
          Schon freigeschaltet: direkt öffnen
        </Link>
      ) : null}
    </section>
  );
}
