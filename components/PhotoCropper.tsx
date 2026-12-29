"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { btnOnNight, btnPrimary } from "@/lib/ui";

const OUTPUT = 1400;
const MAX_ZOOM = 4;

type View = { zoom: number; x: number; y: number };

/** Hält den Ausschnitt innerhalb des Bildes. `x`/`y` sind Anteile der Kantenlänge. */
function clampView(view: View, image: HTMLImageElement): View {
  const min = Math.min(image.naturalWidth, image.naturalHeight);
  const limitX = ((image.naturalWidth / min) * view.zoom - 1) / 2;
  const limitY = ((image.naturalHeight / min) * view.zoom - 1) / 2;
  return {
    zoom: view.zoom,
    x: Math.max(-limitX, Math.min(limitX, view.x)),
    y: Math.max(-limitY, Math.min(limitY, view.y)),
  };
}

function draw(canvas: HTMLCanvasElement, image: HTMLImageElement, view: View) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = canvas.width;
  const scale = (size / Math.min(image.naturalWidth, image.naturalHeight)) * view.zoom;
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  ctx.fillStyle = "#140b26";
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, (size - w) / 2 + view.x * size, (size - h) / 2 + view.y * size, w, h);
}

/**
 * Foto wählen, verschieben und vergrößern. Der Zuschnitt passiert komplett im
 * Browser; Aufnahmeort und andere Bilddaten gehen dabei verloren.
 */
export function PhotoCropper({
  photo,
  onPhoto,
}: {
  photo: string | null;
  onPhoto: (photo: string | null) => void;
}) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [view, setView] = useState<View>({ zoom: 1, x: 0, y: 0 });
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  /** Finger, die gerade auf dem Bild liegen. */
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());

  useEffect(() => {
    if (image && canvasRef.current) draw(canvasRef.current, image, view);
  }, [image, view]);

  /** Vergrößert um einen Punkt; `at` ist sein Abstand zur Bildmitte als Anteil der Kantenlänge. */
  const zoomBy = useCallback(
    (factor: number, at = { x: 0, y: 0 }, move = { x: 0, y: 0 }) => {
      if (!image) return;
      setView((v) => {
        const zoom = Math.max(1, Math.min(MAX_ZOOM, v.zoom * factor));
        const k = zoom / v.zoom;
        return clampView(
          { zoom, x: at.x + move.x - (at.x - v.x) * k, y: at.y + move.y - (at.y - v.y) * k },
          image,
        );
      });
    },
    [image],
  );

  function onMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const pointers = pointersRef.current;
    const before = pointers.get(e.pointerId);
    if (!before) return;
    const box = e.currentTarget.getBoundingClientRect();
    const now = { x: e.clientX, y: e.clientY };
    const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1];
    pointers.set(e.pointerId, now);
    if (!other) {
      zoomBy(1, undefined, { x: (now.x - before.x) / box.width, y: (now.y - before.y) / box.width });
      return;
    }
    const distance = (p: { x: number; y: number }) => Math.max(20, Math.hypot(p.x - other.x, p.y - other.y));
    const center = (p: { x: number; y: number }) => ({
      x: ((p.x + other.x) / 2 - box.left) / box.width - 0.5,
      y: ((p.y + other.y) / 2 - box.top) / box.width - 0.5,
    });
    const from = center(before);
    const to = center(now);
    zoomBy(distance(now) / distance(before), from, { x: to.x - from.x, y: to.y - from.y });
  }

  // Am Computer vergrößert das Mausrad, ohne dass die Seite mitscrollt.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!image || !canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomBy(e.deltaY < 0 ? 1.08 : 1 / 1.08);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [image, zoomBy]);

  function pick(file: File | undefined) {
    if (!file) return;
    setError(null);
    const url = URL.createObjectURL(file);
    const next = new Image();
    next.onload = () => {
      URL.revokeObjectURL(url);
      if (Math.min(next.naturalWidth, next.naturalHeight) < 600) {
        setError("Dieses Foto ist zu klein und würde unscharf gedruckt. Bitte wähle ein größeres.");
        return;
      }
      pointersRef.current.clear();
      setView({ zoom: 1, x: 0, y: 0 });
      setImage(next);
    };
    next.onerror = () => {
      URL.revokeObjectURL(url);
      setError("Dieses Foto lässt sich nicht öffnen. Am besten klappt ein normales Handyfoto (JPG oder PNG).");
    };
    next.src = url;
  }

  function apply() {
    if (!image) return;
    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT;
    canvas.height = OUTPUT;
    draw(canvas, image, view);
    onPhoto(canvas.toDataURL("image/jpeg", 0.9));
    setImage(null);
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label="Foto auswählen"
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {image ? (
        <div className="space-y-4">
          <canvas
            ref={canvasRef}
            width={640}
            height={640}
            aria-label="Foto verschieben und vergrößern"
            className="mx-auto block aspect-square w-full max-w-xs cursor-grab touch-none rounded-full border-4 border-gold active:cursor-grabbing"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
            }}
            onPointerMove={onMove}
            onPointerUp={(e) => pointersRef.current.delete(e.pointerId)}
            onPointerCancel={(e) => pointersRef.current.delete(e.pointerId)}
          />
          <p className="text-center text-base leading-7 text-white/85">
            Mit einem Finger verschieben, mit zwei Fingern größer oder kleiner ziehen.
          </p>
          <div className="flex justify-center gap-4">
            {(
              [
                ["Kleiner", "−", 1 / 1.2],
                ["Größer", "+", 1.2],
              ] as const
            ).map(([label, symbol, factor]) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={() => zoomBy(factor)}
                className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 bg-night/60 text-3xl leading-none text-gold transition hover:border-gold"
              >
                {symbol}
              </button>
            ))}
          </div>
          <button type="button" onClick={apply} className={`${btnPrimary} w-full`}>
            So passt es
          </button>
          <button type="button" onClick={() => setImage(null)} className={`${btnOnNight} w-full`}>
            Abbrechen
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={`${photo ? btnOnNight : btnPrimary} w-full`}
          >
            {photo ? "Anderes Foto wählen" : "Foto auswählen"}
          </button>
          {photo ? (
            <button
              type="button"
              onClick={() => onPhoto(null)}
              className="min-h-11 text-base font-medium text-gold underline underline-offset-4"
            >
              Ohne Foto weitermachen
            </button>
          ) : null}
        </div>
      )}
      {error ? <p role="alert" className="mt-3 text-base text-red-300">{error}</p> : null}
    </div>
  );
}
