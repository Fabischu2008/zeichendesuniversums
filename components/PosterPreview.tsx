import type { AstroProfileResult } from "@/lib/astro/profile";
import { buildPosterShapes, POSTER_H, POSTER_W, type PosterShape } from "@/lib/poster/layout";

/** Vorschau für das Einzelposter. */
export function PosterPreview({
  profile,
  name,
  birthLine,
  text,
  signature,
}: {
  profile: AstroProfileResult;
  name: string;
  birthLine: string;
  text?: string[];
  signature?: string;
}) {
  return (
    <PosterCanvas
      label={`Vorschau: Poster mit dem Himmel von ${name || "dir"}`}
      shapes={buildPosterShapes({ profile, name, birthLine, text, signature })}
    />
  );
}

/** Zeichnet ein Poster im Browser, mit leichtem Schriftzug darüber. */
export function PosterCanvas({
  label,
  shapes,
  photo,
}: {
  label: string;
  shapes: PosterShape[];
  /** Zugeschnittenes Bild; ohne Bild erscheint ein Platzhalter. */
  photo?: string | null;
}) {
  return (
    <svg
      viewBox={`0 0 ${POSTER_W} ${POSTER_H}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full rounded-lg font-heading shadow-2xl shadow-black/60"
    >
      <image href="/images/poster-himmel.jpg" width={POSTER_W} height={POSTER_H} preserveAspectRatio="xMidYMid slice" />
      {shapes.map((s, i) => {
        switch (s.kind) {
          case "line":
            return <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.color} strokeWidth={s.width} opacity={s.opacity} />;
          case "circle":
            return (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.fill ?? "none"} fillOpacity={s.fillOpacity} stroke={s.stroke} strokeWidth={s.width} opacity={s.opacity} />
            );
          case "rect":
            return <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill="none" stroke={s.stroke} strokeWidth={s.width} opacity={s.opacity} />;
          case "path":
            return <path key={i} d={s.d} transform={`translate(${s.x} ${s.y}) scale(${s.scale})`} fill={s.color} />;
          case "photo":
            return photo ? (
              <foreignObject key={i} x={s.x - s.r} y={s.y - s.r} width={2 * s.r} height={2 * s.r}>
                {/* eslint-disable-next-line @next/next/no-img-element -- Bild liegt nur im Browser */}
                <img src={photo} alt="" className="h-full w-full rounded-full object-cover" />
              </foreignObject>
            ) : (
              <g key={i}>
                <circle cx={s.x} cy={s.y} r={s.r} fill="#43306b" fillOpacity={0.75} />
                <text x={s.x} y={s.y + 14} fontSize={44} fontWeight={700} fill="#f2c14e" textAnchor="middle">
                  Euer Foto
                </text>
              </g>
            );
          case "text":
            return (
              <text key={i} x={s.x} y={s.y} fontSize={s.size} fontWeight={s.bold ? 700 : 400} fill={s.color} textAnchor="middle">
                {s.text}
              </text>
            );
        }
      })}
      <text x={600} y={690} fontSize={150} fontWeight={700} fill="#ffffff" opacity={0.13} textAnchor="middle" transform="rotate(-30 600 672)">
        Vorschau
      </text>
    </svg>
  );
}
