"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { notePop, recordPath } from "@/lib/back-trail";

/** Merkt sich unsichtbar den Weg durch die Seiten, für den Zurück-Knopf. */
export function BackTrail() {
  const pathname = usePathname();

  useEffect(() => {
    recordPath(pathname);
  }, [pathname]);

  useEffect(() => {
    window.addEventListener("popstate", notePop);
    return () => window.removeEventListener("popstate", notePop);
  }, []);

  return null;
}
