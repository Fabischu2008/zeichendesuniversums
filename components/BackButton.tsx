"use client";

import { useRouter } from "next/navigation";
import { stepBack } from "@/lib/back-trail";

export const backPill =
  "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-gold/50 px-3 text-sm font-medium text-gold outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-gold/70 sm:px-4";

/** Zurück-Knopf in der Kopfzeile, auf jeder Seite außer der Startseite. */
export function BackButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => stepBack((href) => router.replace(href))}
      className={backPill}
    >
      <span aria-hidden>←</span>
      Zurück
    </button>
  );
}
