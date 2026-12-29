import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import type { AstroProfileResult } from "@/lib/astro/profile";
import { SIGN_PATHS } from "@/lib/astro/sign-paths";
import { ZODIAC_SIGNS, type ZodiacSign } from "@/lib/astro/signs";
import { ascendantSign, type ReadingRow } from "@/lib/astro/simple-reading";

const W = 595;
const H = 842;
const M = 48;
const NIGHT = rgb(0.078, 0.043, 0.149);
const NIGHT_SOFT = rgb(0.133, 0.078, 0.251);
const GOLD = rgb(0.949, 0.757, 0.306);
const LILAC = rgb(0.788, 0.745, 0.875);
const WHITE = rgb(1, 1, 1);

const SHORT: Record<string, string> = {
  sun: "So", moon: "Mo", mercury: "Me", venus: "Ve", mars: "Ma",
  jupiter: "Ju", saturn: "Sa", uranus: "Ur", neptune: "Ne", pluto: "Pl",
};

function drawSign(page: PDFPage, sign: ZodiacSign, cx: number, cy: number, size: number) {
  const { size: box, d } = SIGN_PATHS[sign];
  page.drawSvgPath(d, { x: cx - size / 2, y: cy + size / 2, scale: size / box, color: GOLD, borderWidth: 0 });
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(next, size) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Nachthimmel: Punkte an festen, aber unregelmäßigen Stellen. */
function nightPage(pdf: PDFDocument): PDFPage {
  const page = pdf.addPage([W, H]);
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: NIGHT });
  for (let i = 1; i <= 130; i += 1) {
    page.drawCircle({
      x: (i * 197.3) % W,
      y: (i * 311.9) % H,
      size: i % 11 === 0 ? 1.3 : 0.6,
      color: i % 5 === 0 ? GOLD : WHITE,
      opacity: i % 3 === 0 ? 0.55 : 0.25,
    });
  }
  return page;
}

function centered(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color = WHITE) {
  page.drawText(text, { x: (W - font.widthOfTextAtSize(text, size)) / 2, y, size, font, color });
}

function drawWheel(page: PDFPage, profile: AstroProfileResult, cx: number, cy: number, font: PDFFont) {
  const outer = 178;
  const inner = 140;
  const core = 66;
  const asc = profile.chart.ascendantLongitude;
  const at = (lon: number, r: number) => {
    const a = ((180 + lon - asc) * Math.PI) / 180;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };
  page.drawCircle({ x: cx, y: cy, size: outer, color: NIGHT_SOFT, borderColor: GOLD, borderWidth: 1.6 });
  page.drawCircle({ x: cx, y: cy, size: inner, color: NIGHT, borderColor: GOLD, borderWidth: 1 });
  page.drawCircle({ x: cx, y: cy, size: core, borderColor: LILAC, borderWidth: 0.6 });
  ZODIAC_SIGNS.forEach((sign, i) => {
    page.drawLine({ start: at(i * 30, inner), end: at(i * 30, outer), thickness: 0.8, color: GOLD });
    page.drawLine({ start: at(i * 30, core), end: at(i * 30, inner), thickness: 0.4, color: LILAC, opacity: 0.6 });
    const c = at(i * 30 + 15, (outer + inner) / 2);
    drawSign(page, sign, c.x, c.y, 20);
    const house = ((i - ZODIAC_SIGNS.indexOf(ascendantSign(profile)) + 12) % 12) + 1;
    const h = at(i * 30 + 15, core - 11);
    const label = String(house);
    page.drawText(label, { x: h.x - font.widthOfTextAtSize(label, 8) / 2, y: h.y - 3, size: 8, font, color: LILAC });
  });
  // Eng stehende Planeten wechseln auf den inneren Ring.
  const points = [...profile.planets].sort((a, b) => a.longitude - b.longitude);
  let lastLon = -99;
  let ring = 0;
  for (const p of points) {
    ring = p.longitude - lastLon < 11 ? (ring + 1) % 3 : 0;
    lastLon = p.longitude;
    const pos = at(p.longitude, 122 - ring * 21);
    page.drawCircle({ x: pos.x, y: pos.y, size: 9.5, color: GOLD });
    const label = SHORT[p.key]!;
    page.drawText(label, { x: pos.x - font.widthOfTextAtSize(label, 9) / 2, y: pos.y - 3.2, size: 9, font, color: NIGHT });
    page.drawLine({ start: at(p.longitude, inner), end: at(p.longitude, inner - 5), thickness: 1.4, color: GOLD });
  }
}

/** Persönliches Horoskop zum Herunterladen, wird der E-Mail angehängt. */
export async function buildHoroscopePdf(params: {
  profile: AstroProfileResult;
  reading: ReadingRow[];
  birthLine: string;
  site: string;
}): Promise<Uint8Array> {
  const { profile, reading, birthLine, site } = params;
  const pdf = await PDFDocument.create();
  pdf.setTitle("Dein Horoskop · Zeichen des Universums");
  pdf.setAuthor("Zeichen des Universums");
  pdf.setLanguage("de-DE");
  const serif = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const cover = nightPage(pdf);
  centered(cover, "Zeichen des Universums", 770, serif, 16, GOLD);
  centered(cover, "Dein Horoskop", 722, serif, 42);
  centered(cover, birthLine, 696, sans, 12, LILAC);
  drawWheel(cover, profile, W / 2, 482, sansBold);
  centered(cover, profile.planets.map((p) => `${SHORT[p.key]} ${p.name}`).join("  ·  "), 278, sans, 8, LILAC);
  reading.slice(0, 3).forEach((row, i) => {
    const cx = W / 2 + (i - 1) * 166;
    cover.drawRectangle({ x: cx - 76, y: 134, width: 152, height: 126, color: NIGHT_SOFT, borderColor: GOLD, borderWidth: 0.8 });
    drawSign(cover, row.sign, cx, 220, 38);
    const put = (t: string, y: number, f: PDFFont, s: number, c: typeof GOLD) =>
      cover.drawText(t, { x: cx - f.widthOfTextAtSize(t, s) / 2, y, size: s, font: f, color: c });
    put(row.name, 182, sans, 12, GOLD);
    put(row.sign, 154, serif, 20, WHITE);
  });
  centered(cover, "Du bist kein Widerspruch. Du bist ein ganzer Himmel.", 88, serif, 17, GOLD);

  let page = nightPage(pdf);
  let y = H - 78;
  page.drawText("Das erzählt dein Himmel", { x: M, y, size: 28, font: serif, color: WHITE });
  y -= 34;
  for (const row of reading) {
    const lines = wrap(row.text, sans, 12, W - 2 * M - 92);
    const height = 62 + lines.length * 17;
    if (y - height < 62) {
      page = nightPage(pdf);
      y = H - 60;
    }
    page.drawRectangle({ x: M, y: y - height, width: W - 2 * M, height, color: NIGHT_SOFT, borderColor: GOLD, borderWidth: 0.6, borderOpacity: 0.6 });
    drawSign(page, row.sign, M + 38, y - height / 2, 38);
    const x = M + 76;
    page.drawText(row.theme, { x, y: y - 20, size: 10.5, font: sansBold, color: GOLD });
    page.drawText(`${row.name} in ${row.sign} · Haus ${row.house}`, { x, y: y - 40, size: 16, font: serif, color: WHITE });
    lines.forEach((l, i) => page.drawText(l, { x, y: y - 60 - i * 17, size: 12, font: sans, color: LILAC }));
    y -= height + 12;
  }

  const houses = nightPage(pdf);
  y = H - 78;
  houses.drawText("Deine stärksten Lebensbereiche", { x: M, y, size: 28, font: serif, color: WHITE });
  y -= 40;
  for (const h of profile.houseFocus) {
    houses.drawText(`Haus ${h.house}: ${h.theme}`, { x: M, y, size: 15, font: serif, color: GOLD });
    y -= 19;
    houses.drawText(`${h.count} ${h.count === 1 ? "Planet steht" : "Planeten stehen"} hier.`, { x: M, y, size: 12, font: sans, color: LILAC });
    y -= 30;
  }
  y -= 14;
  houses.drawText("Deine Elemente", { x: M, y, size: 28, font: serif, color: WHITE });
  y -= 40;
  for (const e of profile.elementBalance) {
    houses.drawText(e.element, { x: M, y, size: 13, font: sansBold, color: WHITE });
    houses.drawRectangle({ x: M + 80, y: y - 1, width: 340, height: 11, color: NIGHT_SOFT });
    if (e.percentage > 0) houses.drawRectangle({ x: M + 80, y: y - 1, width: 3.4 * e.percentage, height: 11, color: GOLD });
    houses.drawText(`${e.percentage} %`, { x: M + 432, y, size: 12, font: sans, color: LILAC });
    y -= 28;
  }
  y -= 18;
  for (const t of [profile.narrative.relationshipStyle, profile.narrative.growthPath]) {
    for (const l of wrap(t, sans, 13, W - 2 * M)) {
      houses.drawText(l, { x: M, y, size: 13, font: sans, color: LILAC });
      y -= 19;
    }
    y -= 10;
  }
  centered(houses, "Und was bringt dir 2027?", 142, serif, 22, WHITE);
  centered(houses, `Dein Wort für das Jahr liest du kostenlos auf ${site}/2027`, 118, sans, 12, GOLD);

  const pages = pdf.getPages();
  pages.forEach((p, i) => {
    if (i === 0) return;
    centered(p, "Astrologie ist ein Spiegel zur Selbstreflexion, keine gesicherte Vorhersage.", 40, sans, 9, LILAC);
    centered(p, `${site} · ${i + 1}`, 26, sans, 9, LILAC);
  });
  return pdf.save();
}
