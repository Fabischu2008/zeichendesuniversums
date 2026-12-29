"use client";

import { useCallback, useEffect, useRef } from "react";

const HASH = "#ergebnis";

/**
 * Macht aus dem Wechsel vom Formular zum Ergebnis einen Schritt im Verlauf: Die
 * Zurück-Taste führt dann zu den ausgefüllten Eingaben statt von der Seite weg.
 */
export function useBackToForm(onBack: () => void) {
  const pushed = useRef(false);
  const callback = useRef(onBack);
  useEffect(() => {
    callback.current = onBack;
  });

  useEffect(() => {
    function onPop() {
      if (!pushed.current || window.location.hash === HASH) return;
      pushed.current = false;
      callback.current();
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  /** Aufrufen, sobald das Ergebnis erscheint. */
  const markResult = useCallback(() => {
    if (pushed.current) return;
    pushed.current = true;
    if (window.location.hash !== HASH) window.history.pushState(null, "", HASH);
  }, []);

  /** Für den Knopf auf der Seite. */
  const goBack = useCallback(() => {
    pushed.current = false;
    if (window.location.hash === HASH) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    callback.current();
  }, []);

  return { markResult, goBack };
}
