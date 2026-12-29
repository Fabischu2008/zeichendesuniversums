"use client";

import { useEffect, useRef, useState } from "react";
import { btnOnNight, btnPrimary } from "@/lib/ui";

const OUTPUT = 1400;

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
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => {
    if (image && canvasRef.current) draw(canvasRef.current, image, view);
  }, [image, view]);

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
            aria-label="Foto mit dem Finger verschieben"
            className="mx-auto block aspect-square w-full max-w-xs cursor-grab touch-none rounded-full border-4 border-gold active:cursor-grabbing"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              const last = dragRef.current;
              if (!last || last.id !== e.pointerId) return;
              const width = e.currentTarget.clientWidth || 1;
              const dx = (e.clientX - last.x) / width;
              const dy = (e.clientY - last.y) / width;
              dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
              setView((v) => clampView({ ...v, x: v.x + dx, y: v.y + dy }, image));
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
            onPointerCancel={() => {
              dragRef.current = null;
            }}
          />
          <p className="text-center text-base text-white/85">Schieb euch mit dem Finger in die Mitte.</p>
          <label className="block">
            <span className="text-base font-medium">Größer oder kleiner</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={view.zoom}
              onChange={(e) => setView((v) => clampView({ ...v, zoom: Number(e.target.value) }, image))}
              className="mt-2 h-8 w-full accent-[#f2c14e]"
            />
          </label>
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
