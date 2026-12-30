import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  appendBezierCurve,
  clip,
  closePath,
  endPath,
  moveTo,
  PDFDocument,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  type PDFImage,
  type PDFPage,
} from "pdf-lib";
import { POSTER_H, POSTER_W, type PosterShape } from "@/lib/poster/layout";
import glyphData from "@/lib/poster/pagella-glyphs.json";

/** 30 x 40 cm in Punkt. */
const PAGE_W = (30 / 2.54) * 72;
const K = PAGE_W / POSTER_W;
const PAGE_H = POSTER_H * K;
/** Druckereien schneiden rundum 4 mm ab; der Himmel muss so weit überstehen. */
const BLEED = (0.4 / 2.54) * 72;

const GLYPHS = glyphData as unknown as Record<"regular" | "bold", Record<string, [number, string]>>;

function color(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

/** Zeichnet ein quadratisches Bild in einen Kreis. */
function drawRoundPhoto(page: PDFPage, image: PDFImage, cx: number, cy: number, r: number) {
  const k = r * 0.5523;
  page.pushOperators(
    pushGraphicsState(),
    moveTo(cx + r, cy),
    appendBezierCurve(cx + r, cy + k, cx + k, cy + r, cx, cy + r),
    appendBezierCurve(cx - k, cy + r, cx - r, cy + k, cx - r, cy),
    appendBezierCurve(cx - r, cy - k, cx - k, cy - r, cx, cy - r),
    appendBezierCurve(cx + k, cy - r, cx + r, cy - k, cx + r, cy),
    closePath(),
    clip(),
    endPath(),
  );
  page.drawImage(image, { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r });
  page.pushOperators(popGraphicsState());
}

/** Druckfertiges Poster. Schrift und Zeichen sind Pfade, bleiben also in jeder Größe scharf. */
export async function buildPosterPdf(params: {
  title: string;
  shapes: PosterShape[];
  photo?: Uint8Array;
  /** Für die Druckerei: Himmel rundum 4 mm größer. */
  bleed?: boolean;
}): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(params.title);
  pdf.setAuthor("Zeichen des Universums");
  pdf.setLanguage("de-DE");
  const edge = params.bleed ? BLEED : 0;
  const page = pdf.addPage([PAGE_W + 2 * edge, PAGE_H + 2 * edge]);
  const sky = await pdf.embedJpg(await readFile(path.join(process.cwd(), "private/poster/himmel.jpg")));
  // Gleichmäßig vergrößert, damit der Himmel beide Seiten füllt und sich nicht verzerrt.
  const zoom = 1 + (2 * edge) / PAGE_W;
  page.drawImage(sky, {
    x: 0,
    y: (PAGE_H + 2 * edge - PAGE_H * zoom) / 2,
    width: PAGE_W * zoom,
    height: PAGE_H * zoom,
  });

  const photo = params.photo ? await pdf.embedJpg(params.photo) : null;

  const X = (x: number) => edge + x * K;
  const Y = (y: number) => edge + PAGE_H - y * K;

  for (const s of params.shapes) {
    switch (s.kind) {
      case "line":
        page.drawLine({ start: { x: X(s.x1), y: Y(s.y1) }, end: { x: X(s.x2), y: Y(s.y2) }, thickness: s.width * K, color: color(s.color), opacity: s.opacity ?? 1 });
        break;
      case "circle":
        page.drawCircle({
          x: X(s.x),
          y: Y(s.y),
          size: s.r * K,
          color: s.fill ? color(s.fill) : undefined,
          opacity: s.fill ? (s.fillOpacity ?? s.opacity ?? 1) : undefined,
          borderColor: s.stroke ? color(s.stroke) : undefined,
          borderWidth: s.stroke ? (s.width ?? 1) * K : 0,
          borderOpacity: s.opacity ?? 1,
        });
        break;
      case "rect":
        page.drawRectangle({ x: X(s.x), y: Y(s.y + s.h), width: s.w * K, height: s.h * K, borderColor: color(s.stroke), borderWidth: s.width * K, borderOpacity: s.opacity ?? 1 });
        break;
      case "path":
        page.drawSvgPath(s.d, { x: X(s.x), y: Y(s.y), scale: s.scale * K, color: color(s.color), borderWidth: 0 });
        break;
      case "photo":
        if (photo) drawRoundPhoto(page, photo, X(s.x), Y(s.y), s.r * K);
        break;
      case "text": {
        const font = GLYPHS[s.bold ? "bold" : "regular"];
        const glyphs = [...s.text].map((c) => font[c] ?? font[" "]!);
        const unit = s.size / 1000;
        let x = s.x - (glyphs.reduce((sum, [w]) => sum + w, 0) * unit) / 2;
        for (const [width, d] of glyphs) {
          if (d) page.drawSvgPath(d, { x: X(x), y: Y(s.y), scale: unit * K, color: color(s.color), borderWidth: 0 });
          x += width * unit;
        }
        break;
      }
    }
  }
  return pdf.save();
}
