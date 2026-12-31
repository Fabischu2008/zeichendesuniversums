/** Einfache Bremse je Serverinstanz, damit niemand fremde Postfächer flutet. */
const WINDOW_MS = 60 * 60 * 1000;

export function createThrottle() {
  const hits = new Map<string, number[]>();
  return function tooMany(key: string, limit: number): boolean {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
    if (hits.size > 5000) hits.clear();
    hits.set(key, [...recent, now]);
    return recent.length >= limit;
  };
}
