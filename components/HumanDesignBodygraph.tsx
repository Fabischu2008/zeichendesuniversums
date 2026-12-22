/**
 * Bodygraph-Geometrie aus @roxyapi/ui 1.15.0.
 * Copyright (c) 2026 Roxy Labs. MIT License.
 * https://github.com/RoxyAPI/ui
 *
 * Übernommen sind die Zentren, die 64 Tor-Anker, die 36 geraden Kanäle
 * und die Silhouette (Raster 0–100, viewBox 0 0 432 612).
 * Farben, Beschriftung und die React-Ausgabe sind von uns.
 */

import type { HumanDesignActivation } from "@/lib/tools/human-design";

type Point = { x: number; y: number };
type CenterId =
  | "head"
  | "ajna"
  | "throat"
  | "g"
  | "heart"
  | "spleen"
  | "sacral"
  | "solar-plexus"
  | "root";

type HumanDesignBodygraphProps = {
  definedCenters: string[];
  channels?: string[];
  gates?: number[];
  personalityGates?: number[];
  designGates?: number[];
  personality?: HumanDesignActivation[];
  design?: HumanDesignActivation[];
};

const GRID = 6;
const ORIGIN_X = 14;
const AXIS = 50;
const WIDTH = (86 - ORIGIN_X) * GRID;
const HEIGHT = 102 * GRID;
const GATE_R = 1.02 * GRID;

const COL = 2.87;
const WIDE = 4.4;
const EDGE = 5.65;

function mapPoint(x: number, y: number): Point {
  return { x: (x - ORIGIN_X) * GRID, y: y * GRID };
}

function mirror(x: number) {
  return AXIS * 2 - x;
}

const GATE_GRID: Record<number, [number, number]> = {};

function place(centerGates: Record<number, [number, number]>) {
  Object.assign(GATE_GRID, centerGates);
}

place({
  64: [AXIS - COL, 11.2],
  61: [AXIS, 11.2],
  63: [AXIS + COL, 11.2],
  47: [AXIS - COL, 18],
  24: [AXIS, 18],
  4: [AXIS + COL, 18],
  17: [AXIS - COL, 20.6],
  11: [AXIS + COL, 20.6],
  43: [AXIS, 25.3],
  62: [AXIS - COL, 32.4],
  23: [AXIS, 32.4],
  56: [AXIS + COL, 32.4],
  16: [AXIS - WIDE, 34.7],
  35: [AXIS + WIDE, 34.7],
  20: [AXIS - WIDE, 37.3],
  12: [AXIS + WIDE, 37.3],
  45: [AXIS + WIDE, 39.6],
  31: [AXIS - COL, 41.9],
  8: [AXIS, 41.9],
  33: [AXIS + COL, 41.9],
  1: [AXIS, 47.7],
  7: [AXIS - COL, 50.3],
  13: [AXIS + COL, 50.3],
  10: [AXIS - EDGE, 53.4],
  25: [AXIS + EDGE, 53.4],
  15: [AXIS - COL, 56.8],
  46: [AXIS + COL, 56.8],
  2: [AXIS, 59.2],
  21: [63.9, 59.5],
  51: [62.1, 61.3],
  26: [60.1, 63.3],
  40: [66.6, 63.3],
  48: [20, 70.8],
  57: [22.5, 72.4],
  44: [25, 73.8],
  50: [27.7, 75.3],
  32: [25, 76.6],
  28: [22.5, 78],
  18: [20, 79.5],
  5: [AXIS - COL, 72.7],
  14: [AXIS, 72.7],
  29: [AXIS + COL, 72.7],
  34: [AXIS - WIDE, 75.4],
  27: [AXIS - WIDE, 79],
  59: [AXIS + WIDE, 79],
  42: [AXIS - COL, 81.7],
  3: [AXIS, 81.7],
  9: [AXIS + COL, 81.7],
  53: [AXIS - COL, 90.2],
  60: [AXIS, 90.2],
  52: [AXIS + COL, 90.2],
  54: [AXIS - WIDE, 92.6],
  19: [AXIS + WIDE, 92.6],
  38: [AXIS - WIDE, 95.3],
  39: [AXIS + WIDE, 95.3],
  58: [AXIS - WIDE, 98.1],
  41: [AXIS + WIDE, 98.1],
});

const SOLAR_FROM_SPLEEN: Record<number, number> = {
  48: 36,
  57: 22,
  44: 37,
  50: 6,
  32: 49,
  28: 55,
  18: 30,
};

for (const [spleenGate, solarGate] of Object.entries(SOLAR_FROM_SPLEEN)) {
  const [x, y] = GATE_GRID[Number(spleenGate)];
  GATE_GRID[solarGate] = [mirror(x), y];
}

const GATES: Record<number, Point> = {};
for (const [gate, [x, y]] of Object.entries(GATE_GRID)) {
  GATES[Number(gate)] = mapPoint(x, y);
}

function corners(halfWidth: number, top: number, bottom: number): Point[] {
  return [
    mapPoint(AXIS - halfWidth, top),
    mapPoint(AXIS + halfWidth, top),
    mapPoint(AXIS + halfWidth, bottom),
    mapPoint(AXIS - halfWidth, bottom),
  ];
}

const SPLEEN_GRID: Array<[number, number]> = [
  [18.3, 68.3],
  [18.3, 82],
  [30.3, 75.15],
];

const CENTERS: Array<{ id: CenterId; keys: string[]; points: Point[]; radius: number }> = [
  {
    id: "head",
    keys: ["Kopf"],
    points: [mapPoint(43.55, 12.5), mapPoint(56.45, 12.5), mapPoint(50, 1.7)],
    radius: 5,
  },
  {
    id: "ajna",
    keys: ["Ajna"],
    points: [mapPoint(43.55, 16.5), mapPoint(56.45, 16.5), mapPoint(50, 27.7)],
    radius: 5,
  },
  { id: "throat", keys: ["Kehle"], points: corners(5.9, 31, 43.3), radius: 8 },
  {
    id: "g",
    keys: ["G"],
    points: [
      mapPoint(50, 45.8),
      mapPoint(57.7, 53.6),
      mapPoint(50, 61.4),
      mapPoint(42.3, 53.6),
    ],
    radius: 5,
  },
  {
    id: "heart",
    keys: ["Herzzentrum"],
    points: [mapPoint(56.65, 65.23), mapPoint(64.2, 56.74), mapPoint(69.75, 65.23)],
    radius: 4,
  },
  {
    id: "spleen",
    keys: ["Milz"],
    points: SPLEEN_GRID.map(([x, y]) => mapPoint(x, y)),
    radius: 5,
  },
  { id: "sacral", keys: ["Sakralzentrum"], points: corners(5.9, 71.3, 83.1), radius: 8 },
  {
    id: "solar-plexus",
    keys: ["Solarplexus-Zentrum"],
    points: SPLEEN_GRID.map(([x, y]) => mapPoint(mirror(x), y)),
    radius: 5,
  },
  { id: "root", keys: ["Wurzelzentrum"], points: corners(5.9, 88.5, 99.8), radius: 8 },
];

const DEFINED_FILL: Record<CenterId, { fill: string; stroke: string }> = {
  head: { fill: "#f3e2ae", stroke: "#b0893e" },
  ajna: { fill: "#c9deb4", stroke: "#6d9454" },
  throat: { fill: "#e6d2b3", stroke: "#a68455" },
  g: { fill: "#f3e2ae", stroke: "#b0893e" },
  heart: { fill: "#f0b7ae", stroke: "#c2685c" },
  spleen: { fill: "#e6d2b3", stroke: "#a68455" },
  sacral: { fill: "#f0b7ae", stroke: "#c2685c" },
  "solar-plexus": { fill: "#e6d2b3", stroke: "#a68455" },
  root: { fill: "#e6d2b3", stroke: "#a68455" },
};

const CHANNELS: Array<[number, number]> = [
  [64, 47],
  [61, 24],
  [63, 4],
  [17, 62],
  [11, 56],
  [43, 23],
  [16, 48],
  [20, 34],
  [20, 10],
  [7, 31],
  [1, 8],
  [13, 33],
  [21, 45],
  [12, 22],
  [35, 36],
  [57, 20],
  [15, 5],
  [2, 14],
  [46, 29],
  [34, 10],
  [10, 57],
  [25, 51],
  [27, 50],
  [57, 34],
  [26, 44],
  [18, 58],
  [28, 38],
  [32, 54],
  [3, 60],
  [9, 52],
  [42, 53],
  [59, 6],
  [19, 49],
  [39, 55],
  [41, 30],
  [37, 40],
];

const PERSONALITY = "#241c18";
const DESIGN = "#c23b32";
const CHANNEL_WIDTH = 5.25;

const SILHOUETTE = bodySilhouette();

function bodySilhouette() {
  const right: Array<[number, number]> = [
    [50, 3],
    [58, 3],
    [60, 10],
    [57, 17.5],
    [56.5, 20.5],
    [53.5, 23.5],
    [51.5, 27],
    [54, 28],
    [64, 30],
    [79, 35],
    [83, 42],
    [84, 58],
    [83, 74],
    [83, 86],
    [76, 93],
    [68, 97],
    [64, 99],
    [62, 100.5],
    [60, 100.5],
  ];
  const at = (x: number, y: number) => {
    const p = mapPoint(x, y);
    return `${p.x} ${p.y}`;
  };
  const commands = [`M ${at(right[0][0], right[0][1])}`];
  for (let i = 1; i + 2 < right.length; i += 3) {
    commands.push(
      `C ${at(right[i][0], right[i][1])} ${at(right[i + 1][0], right[i + 1][1])} ${at(right[i + 2][0], right[i + 2][1])}`,
    );
  }
  const last = right[right.length - 1];
  commands.push(`L ${at(mirror(last[0]), last[1])}`);
  for (let i = right.length - 3; i >= 1; i -= 3) {
    commands.push(
      `C ${at(mirror(right[i + 1][0]), right[i + 1][1])} ${at(mirror(right[i][0]), right[i][1])} ${at(mirror(right[i - 1][0]), right[i - 1][1])}`,
    );
  }
  commands.push("Z");
  return commands.join(" ");
}

function roundedPolygon(points: Point[], radius: number) {
  const count = points.length;
  const commands: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const previous = points[(index - 1 + count) % count];
    const current = points[index];
    const next = points[(index + 1) % count];
    const toPrevious = { x: current.x - previous.x, y: current.y - previous.y };
    const toNext = { x: next.x - current.x, y: next.y - current.y };
    const previousLength = Math.hypot(toPrevious.x, toPrevious.y) || 1;
    const nextLength = Math.hypot(toNext.x, toNext.y) || 1;
    const used = Math.min(radius, previousLength / 2.4, nextLength / 2.4);
    const start = {
      x: current.x - (toPrevious.x / previousLength) * used,
      y: current.y - (toPrevious.y / previousLength) * used,
    };
    const end = {
      x: current.x + (toNext.x / nextLength) * used,
      y: current.y + (toNext.y / nextLength) * used,
    };
    commands.push(
      index === 0
        ? `M ${start.x} ${start.y}`
        : `L ${start.x} ${start.y}`,
    );
    commands.push(`Q ${current.x} ${current.y} ${end.x} ${end.y}`);
  }
  commands.push("Z");
  return commands.join(" ");
}

type GateSide = "personality" | "design" | "both" | "none";

function gateSide(
  gate: number,
  personality: Set<number>,
  design: Set<number>,
  active: Set<number>,
): GateSide {
  const inPersonality = personality.has(gate);
  const inDesign = design.has(gate);
  if (inPersonality && inDesign) return "both";
  if (inPersonality) return "personality";
  if (inDesign) return "design";
  if (active.has(gate)) return "personality";
  return "none";
}

const PLANET_GLYPH: Record<string, string> = {
  Sonne: "☉",
  Erde: "⊕",
  Nordknoten: "☊",
  Südknoten: "☋",
  Mond: "☽",
  Merkur: "☿",
  Venus: "♀",
  Mars: "♂",
  Jupiter: "♃",
  Saturn: "♄",
  Uranus: "♅",
  Neptun: "♆",
  Pluto: "♇",
};

function ActivationColumn({
  title,
  rows,
  tone,
}: {
  title: string;
  rows: HumanDesignActivation[];
  tone: "design" | "personality";
}) {
  const color = tone === "design" ? DESIGN : PERSONALITY;
  return (
    <div>
      <p
        className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em]"
        style={{ color }}
      >
        {title}
      </p>
      <ol className="mt-2 space-y-1">
        {rows.map((row) => (
          <li
            key={`${tone}-${row.name}`}
            className="flex items-baseline justify-between gap-2 text-[13px] leading-5 tabular-nums"
            style={{ color }}
          >
            <span className="flex items-baseline gap-1.5">
              <span aria-hidden className="w-4 text-center text-sm">
                {PLANET_GLYPH[row.name] ?? "•"}
              </span>
              <span className="sr-only">{row.name}</span>
            </span>
            <span className="font-medium">
              {row.gate}.{row.line}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function HumanDesignBodygraph({
  definedCenters,
  channels = [],
  gates = [],
  personalityGates = [],
  designGates = [],
  personality = [],
  design = [],
}: HumanDesignBodygraphProps) {
  const defined = new Set(definedCenters);
  const channelSet = new Set(channels);
  const activeGates = new Set(gates);
  const personalitySet = new Set(personalityGates);
  const designSet = new Set(designGates);
  const isChannelOn = (a: number, b: number) =>
    channelSet.has(`${a}-${b}`) || channelSet.has(`${b}-${a}`);

  return (
    <figure data-bodygraph className="mx-auto w-full px-1 sm:px-3">
      <div className="sm:grid sm:grid-cols-[11rem_minmax(0,1fr)_11rem] sm:items-start sm:gap-x-6">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full sm:col-start-2 sm:row-start-1"
          role="img"
          aria-label="Bodygraph mit neun Zentren, 36 Kanälen und Toren"
          shapeRendering="geometricPrecision"
        >
          <path d={SILHOUETTE} fill="#f4efe8" />
          {CHANNELS.map(([a, b]) => {
            const from = GATES[a];
            const to = GATES[b];
            return (
              <line
                key={`off-${a}-${b}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="#d9d3cb"
                strokeWidth={CHANNEL_WIDTH}
                strokeLinecap="round"
              />
            );
          })}
          {CHANNELS.map(([a, b]) => {
            if (!isChannelOn(a, b)) return null;
            const from = GATES[a];
            const to = GATES[b];
            const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
            return (
              <g key={`on-${a}-${b}`}>
                {[
                  [a, from],
                  [b, to],
                ].map(([gate, point]) => {
                  const side = gateSide(
                    gate as number,
                    personalitySet,
                    designSet,
                    activeGates,
                  );
                  const at = point as Point;
                  if (side === "both") {
                    return (
                      <g key={gate as number}>
                        <line
                          x1={at.x}
                          y1={at.y}
                          x2={mid.x}
                          y2={mid.y}
                          stroke={DESIGN}
                          strokeWidth={CHANNEL_WIDTH}
                          strokeLinecap="butt"
                        />
                        <line
                          x1={at.x}
                          y1={at.y}
                          x2={mid.x}
                          y2={mid.y}
                          stroke={PERSONALITY}
                          strokeWidth={CHANNEL_WIDTH}
                          strokeLinecap="butt"
                          strokeDasharray="3.5 3.5"
                        />
                      </g>
                    );
                  }
                  return (
                    <line
                      key={gate as number}
                      x1={at.x}
                      y1={at.y}
                      x2={mid.x}
                      y2={mid.y}
                      stroke={side === "design" ? DESIGN : PERSONALITY}
                      strokeWidth={CHANNEL_WIDTH}
                      strokeLinecap="round"
                    />
                  );
                })}
              </g>
            );
          })}
          {CENTERS.map((center) => {
            const on = center.keys.some((key) => defined.has(key));
            const paint = DEFINED_FILL[center.id];
            return (
              <path
                key={center.id}
                d={roundedPolygon(center.points, center.radius)}
                fill={on ? paint.fill : "#ffffff"}
                stroke={on ? paint.stroke : "#c9c2b8"}
                strokeWidth={on ? 1.8 : 1.35}
                strokeLinejoin="round"
              />
            );
          })}
          {Object.entries(GATES).map(([gateKey, point]) => {
            const gate = Number(gateKey);
            const side = gateSide(gate, personalitySet, designSet, activeGates);
            const on = side !== "none";
            return (
              <g key={gate}>
                {side === "both" ? (
                  <>
                    <path d={semicircle(point, 1)} fill={DESIGN} />
                    <path d={semicircle(point, 0)} fill={PERSONALITY} />
                  </>
                ) : (
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={GATE_R}
                    fill={
                      side === "design" ? DESIGN : side === "personality" ? PERSONALITY : "#ffffff"
                    }
                    stroke={on ? "none" : "#d5cfc7"}
                    strokeWidth={0.8}
                  />
                )}
                <text
                  x={point.x}
                  y={point.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={on ? "#ffffff" : "#6f675f"}
                  fontSize={7.35}
                  fontWeight={650}
                  fontFamily="inherit"
                >
                  {gate}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:contents">
          <div className="sm:col-start-1 sm:row-start-1 sm:mt-8">
            <ActivationColumn title="Design" rows={design} tone="design" />
          </div>
          <div className="sm:col-start-3 sm:row-start-1 sm:mt-8">
            <ActivationColumn title="Persönlichkeit" rows={personality} tone="personality" />
          </div>
        </div>
      </div>
      <figcaption className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-black/60">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: PERSONALITY }} />
          Persönlichkeit
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: DESIGN }} />
          Design
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border border-[#c9c2b8] bg-white" />
          Zentrum offen
        </span>
      </figcaption>
    </figure>
  );
}

function semicircle(point: Point, sweep: 0 | 1) {
  return `M ${point.x} ${point.y - GATE_R} A ${GATE_R} ${GATE_R} 0 0 ${sweep} ${point.x} ${point.y + GATE_R} Z`;
}
