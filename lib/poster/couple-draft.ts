import type { PersonForm } from "@/components/PersonFields";
import type { PosterTextMode } from "@/lib/poster/product";

/** Zwischenstand des Paarposters: von der Paaranalyse zum Poster und über die Bezahlung hinweg. */
export type CoupleDraft = {
  a: PersonForm;
  b: PersonForm;
  since: string;
  textMode: PosterTextMode;
  customText: string;
};

const DRAFT_KEY = "zd:paarposter:entwurf_v1";
const PHOTO_KEY = "zd:paarposter:foto_v1";

function read(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    /* privater Modus oder Speicher voll */
  }
}

export function readCoupleDraft(): CoupleDraft | null {
  try {
    const draft = JSON.parse(read(DRAFT_KEY) ?? "null") as CoupleDraft | null;
    return draft?.a && draft.b ? draft : null;
  } catch {
    return null;
  }
}

export const writeCoupleDraft = (draft: CoupleDraft | null) => write(DRAFT_KEY, draft && JSON.stringify(draft));
export const readCouplePhoto = () => read(PHOTO_KEY);
export const writeCouplePhoto = (photo: string | null) => write(PHOTO_KEY, photo);
