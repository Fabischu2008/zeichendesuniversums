"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

function safeJsonParse(raw: string): unknown {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return { _nonJson: true, raw };
  }
}

export function EmailForm({
  redirectTo = "/freebie/download",
  source = "freebie",
  submitLabel = "Kostenloser Guide",
}: {
  redirectTo?: string | null;
  source?: string;
  /** z. B. „PDF kostenlos laden“ auf thematischen Landingpages */
  submitLabel?: string;
}) {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);

    try {
      const res = await fetch("/api/email/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          first_name: firstName,
          source,
        }),
      });

      const raw = await res.text();
      const parsed = safeJsonParse(raw);
      const data = (parsed && typeof parsed === "object" ? parsed : {}) as {
        ok?: boolean;
        saved?: boolean;
        message?: string;
      };

      if (!res.ok) {
        throw new Error(data.message || `Bitte versuch es erneut (HTTP ${res.status}).`);
      }

      if (data.ok === false) {
        throw new Error(
          data.message || "Bitte versuch es erneut.",
        );
      }

      if (data.saved === false) {
        throw new Error(
          data.message ||
            "Eintragung gespeichert, aber E-Mail-Versand fehlgeschlagen. Bitte in Resend API-Key/Absender prüfen.",
        );
      }

      setStatus("success");
      if (redirectTo) {
        router.push(redirectTo);
      }
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className="block">
        <span className="text-sm font-medium">Dein Vorname (freiwillig)</span>
        <input
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          name="given-name"
          autoComplete="given-name"
          maxLength={24}
          className="mt-2 h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-base outline-none focus:border-black/30 dark:border-white/15 dark:bg-black/20 dark:focus:border-white/30"
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium">E‑Mail</span>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          required
          placeholder="du@beispiel.de"
          className="mt-2 h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm outline-none placeholder:text-black/40 focus:border-black/30 dark:border-white/15 dark:bg-black/20 dark:placeholder:text-white/40 dark:focus:border-white/30"
        />
      </label>

      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex h-12 w-full items-center justify-center rounded-full bg-gold px-5 text-sm font-semibold text-night hover:bg-gold-bright disabled:opacity-60"
      >
        {status === "loading" ? "Sende…" : submitLabel}
      </button>

      <div aria-live="polite">
        {status === "error" ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : null}
        {status === "success" ? (
          <p className="text-sm text-violet-700 dark:text-violet-400">
            {redirectTo ? "Danke! Weiterleitung…" : "Danke, du bist eingetragen."}
          </p>
        ) : null}
      </div>
    </form>
  );
}

