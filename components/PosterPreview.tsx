import type { AstroProfileResult } from "@/lib/astro/profile";
import { buildPosterShapes, POSTER_H, POSTER_W } from "@/lib/poster/layout";

/** Poster als Vorschau im Browser, mit leichtem Schriftzug darüber. */
export function PosterPreview({
  profile,
  name,
  birthLine,
  text,
}: {
  profile: AstroProfileResult;
  name: string;
  birthLine: string;
  text?: string[];
}) {
  return (
    <svg
      viewBox={`0 0 ${POSTER_W} ${POSTER_H}`}
      role="img"
      aria-label={`Vorschau: Poster mit dem Himmel von ${name || "dir"}`}
      className="block h-auto w-full rounded-lg font-heading shadow-2xl shadow-black/60"
    >
      <image href="/images/poster-himmel.jpg" width={POSTER_W} height={POSTER_H} preserveAspectRatio="xMidYMid slice" />
      {buildPosterShapes({ profile, name, birthLine, text }).map((s, i) => {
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
