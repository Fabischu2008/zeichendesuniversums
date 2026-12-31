"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ZodiacSign } from "@/lib/astro/signs";
import { btnPrimary, nightCard } from "@/lib/ui";
import { SIGN_SLUG } from "@/lib/year-2027";

/** Direkt unter dem Wort: Wort, Tage und Frage per E-Mail zum Aufheben. */
export function YearMailCard({ sign }: { sign: ZodiacSign }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [newsletter, setNewsletter] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const statusRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (status === "sent") {
      statusRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [status]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/email/year-2027", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, website, newsletter, sign: SIGN_SLUG[sign] }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.message || "Das hat nicht geklappt. Bitte versuch es noch einmal.");
      }
      setStatus("sent");
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Bitte versuch es noch einmal.");
    }
  }

  if (status === "sent") {
    return (
      <section ref={statusRef} className={`${nightCard} scroll-mt-24`} role="status">
        <h2 className="text-2xl font-semibold tracking-tight">Deine E-Mail ist unterwegs ✨</h2>
        <p className="mt-3 text-base leading-7 text-white/85">
          Schau in dein Postfach: <strong className="break-all">{email}</strong>. Nichts da? Dann
          sieh bitte auch im Spam-Ordner nach.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-3 min-h-11 text-left text-base font-medium text-gold underline underline-offset-4"
        >
          Adresse ändern oder noch einmal schicken
        </button>
      </section>
    );
  }

  return (
    <section className={nightCard}>
      <h2 className="text-2xl font-semibold tracking-tight">Möchtest du das per E-Mail haben?</h2>
      <p className="mt-3 text-base leading-7 text-white/85">
        Trag einfach deine E-Mail-Adresse ein. Du bekommst dein Wort für 2027, was es bedeutet und
        welche Tage für dich wichtig werden. Kostenlos.
      </p>
      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            name="email"
            required
            aria-label="Deine E-Mail-Adresse"
            autoComplete="email"
            inputMode="email"
            placeholder="Deine E-Mail-Adresse"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-13 w-full min-w-0 rounded-2xl border border-white/20 bg-white px-4 text-base text-black outline-none placeholder:text-black/55 focus:border-gold"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className={`${btnPrimary} shrink-0 sm:h-13`}
          >
            {status === "loading" ? "Wird verschickt…" : "Kostenlos zuschicken"}
          </button>
        </div>
        <div aria-hidden className="hidden">
          <input
            tabIndex={-1}
            autoComplete="off"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        {error ? (
          <p role="alert" className="text-base text-red-300">
            {error}
          </p>
        ) : null}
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
        <p className="text-sm leading-6 text-white/70">
          Wie deine Daten geschützt sind, steht in der{" "}
          <Link href="/datenschutz" className="text-gold underline underline-offset-4">
            Datenschutzerklärung
          </Link>
          .
        </p>
      </form>
    </section>
  );
}
