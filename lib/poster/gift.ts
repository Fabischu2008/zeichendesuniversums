/** Vom Jahreswechsel bis zum 14. Februar werben wir mit dem Valentinstag, danach allgemein. */
export function isValentineSeason(now = new Date()): boolean {
  const month = now.getMonth() + 1;
  const day = now.getDate();
  return (month === 12 && day >= 27) || month === 1 || (month === 2 && day <= 14);
}

export function coupleGiftLabel(now = new Date()): string {
  return isValentineSeason(now) ? "Das Geschenk zum Valentinstag" : "Ideal als Geschenk";
}
