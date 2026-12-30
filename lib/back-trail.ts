/**
 * Weg des Besuchers seit dem letzten vollen Laden der Seite. Damit weiß der
 * Zurück-Knopf, ob ein Schritt zurück auf der eigenen Website landet – und nicht
 * bei Google oder auf einer verlassenen Bezahlseite.
 */
let trail: string[] = [];
/** Vorige eigene Seite, wenn diese hier neu geladen wurde. */
let previous: string | null = null;
let popped = false;
let innerStep: (() => void) | null = null;

/** Übergeordnete Seite für Besucher, die direkt hier gelandet sind. */
export function parentPath(path: string): string {
  const special: Record<string, string> = {
    "/checkout": "/buch",
    "/freebie/download": "/freebie",
    "/liebes-test/guide": "/liebes-test",
    "/poster/fertig": "/poster",
    "/tools/bewusstsein/stufen": "/tools/bewusstsein",
    "/tools/birth-chart/profile": "/tools/birth-chart",
  };
  if (special[path]) return special[path];
  const section = /^\/(2027|buch|blog|tools)\/[^/]+$/.exec(path);
  return section ? `/${section[1]}` : "/";
}

/** Beim Wechsel der Seite aufrufen. */
export function recordPath(path: string) {
  if (trail.length === 0) {
    previous = sameOriginReferrer(path);
    trail = [path];
  } else if (trail[trail.length - 1] !== path) {
    const known = popped ? trail.lastIndexOf(path) : -1;
    trail = known >= 0 ? trail.slice(0, known + 1) : [...trail, path];
  }
  popped = false;
}

function sameOriginReferrer(path: string): string | null {
  try {
    const url = new URL(document.referrer);
    if (url.origin !== window.location.origin || url.pathname === path) return null;
    return url.pathname + url.search;
  } catch {
    return null;
  }
}

/** Zurück-Taste des Browsers oder `history.back()`. */
export function notePop() {
  popped = trail[trail.length - 1] !== window.location.pathname;
}

/** Tests melden hier ihre vorige Frage an, damit „Zurück“ nicht alle Antworten verwirft. */
export function setInnerStep(step: (() => void) | null) {
  innerStep = step;
}

export function stepBack(replace: (href: string) => void) {
  if (innerStep) {
    innerStep();
    return;
  }
  // Ergebnis der Rechner: ein Schritt zurück zeigt wieder die ausgefüllten Eingaben.
  if (window.location.hash === "#ergebnis" && window.history.length > 1) {
    window.history.back();
    return;
  }
  const from = window.location.pathname;
  if (trail.length > 1) {
    // Sprungmarken auf derselben Seite zählen nicht als Schritt.
    let tries = 0;
    const again = () => {
      if (window.location.pathname === from && ++tries < 20) window.history.back();
      else window.removeEventListener("popstate", again);
    };
    window.addEventListener("popstate", again);
    window.history.back();
    return;
  }
  const target = previous ?? parentPath(from);
  trail = [];
  previous = null;
  replace(target);
}
