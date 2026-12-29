/** Vorname aus einem freien Feld: nur Buchstaben, Leerzeichen, Bindestrich, Apostroph. */
export function cleanFirstName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .normalize("NFC")
    .replace(/[^\p{L}\p{M} '’-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 24)
    .trim();
}
