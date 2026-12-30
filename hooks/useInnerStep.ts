"use client";

import { useEffect } from "react";
import { setInnerStep } from "@/lib/back-trail";

/** Solange `active`, führt der Zurück-Knopf oben einen Schritt im Test zurück. */
export function useInnerStep(active: boolean, onBack: () => void) {
  useEffect(() => {
    if (!active) return;
    setInnerStep(onBack);
    return () => setInnerStep(null);
  });
}
