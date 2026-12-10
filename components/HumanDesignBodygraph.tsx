type HumanDesignBodygraphProps = {
  definedCenters: string[];
  channels?: string[];
  gates?: number[];
  personalityGates?: number[];
  designGates?: number[];
};

type Point = { x: number; y: number };

type CenterShape = { key: string; d: string; fill: string };

type ChannelLink = {
  a: number;
  b: number;
  /** Fester Pfad, wenn eine Gerade durch ein Zentrum laufen würde. */
  d?: string;
  bend?: number;
};

const CENTERS: CenterShape[] = [
  { key: "Kopf", d: "M170 16 L114 96 L226 96 Z", fill: "#ede9fe" },
  { key: "Ajna", d: "M114 106 L226 106 L170 188 Z", fill: "#ddd6fe" },
  {
    key: "Kehle",
    d: "M114 204 H226 A8 8 0 0 1 234 212 V296 A8 8 0 0 1 226 304 H114 A8 8 0 0 1 106 296 V212 A8 8 0 0 1 114 204 Z",
    fill: "#ede9fe",
  },
  { key: "G", d: "M170 332 L234 396 L170 460 L106 396 Z", fill: "#ddd6fe" },
  { key: "Herzzentrum", d: "M250 348 L332 396 L250 444 Z", fill: "#f3e8ff" },
  { key: "Milz", d: "M96 388 L4 510 L96 632 Z", fill: "#e0e7ff" },
  { key: "Solarplexus-Zentrum", d: "M242 468 L332 548 L242 628 Z", fill: "#fae8ff" },
  {
    key: "Sakralzentrum",
    d: "M114 488 H226 A8 8 0 0 1 234 496 V576 A8 8 0 0 1 226 584 H114 A8 8 0 0 1 106 576 V496 A8 8 0 0 1 114 488 Z",
    fill: "#ede9fe",
  },
  {
    key: "Wurzelzentrum",
    d: "M114 608 H226 A8 8 0 0 1 234 616 V692 A8 8 0 0 1 226 700 H114 A8 8 0 0 1 106 692 V616 A8 8 0 0 1 114 608 Z",
    fill: "#ddd6fe",
  },
];

const GATES: Record<number, Point> = {
  64: { x: 142, y: 80 },
  61: { x: 170, y: 80 },
  63: { x: 198, y: 80 },
  47: { x: 142, y: 118 },
  24: { x: 170, y: 118 },
  4: { x: 198, y: 118 },
  17: { x: 156, y: 150 },
  43: { x: 170, y: 168 },
  11: { x: 184, y: 150 },
  62: { x: 142, y: 218 },
  23: { x: 170, y: 218 },
  56: { x: 198, y: 218 },
  16: { x: 128, y: 242 },
  20: { x: 128, y: 268 },
  31: { x: 146, y: 290 },
  8: { x: 170, y: 290 },
  33: { x: 194, y: 290 },
  45: { x: 212, y: 236 },
  12: { x: 212, y: 258 },
  35: { x: 212, y: 280 },
  1: { x: 170, y: 354 },
  7: { x: 146, y: 372 },
  13: { x: 194, y: 372 },
  10: { x: 124, y: 396 },
  25: { x: 216, y: 400 },
  15: { x: 146, y: 424 },
  2: { x: 170, y: 440 },
  46: { x: 194, y: 424 },
  51: { x: 268, y: 372 },
  21: { x: 294, y: 380 },
  26: { x: 262, y: 424 },
  40: { x: 292, y: 412 },
  48: { x: 80, y: 430 },
  57: { x: 80, y: 468 },
  44: { x: 80, y: 506 },
  50: { x: 84, y: 548 },
  32: { x: 50, y: 530 },
  28: { x: 34, y: 492 },
  18: { x: 76, y: 590 },
  5: { x: 146, y: 506 },
  14: { x: 170, y: 506 },
  29: { x: 198, y: 506 },
  34: { x: 128, y: 530 },
  27: { x: 128, y: 558 },
  42: { x: 146, y: 568 },
  3: { x: 170, y: 568 },
  9: { x: 198, y: 568 },
  59: { x: 212, y: 536 },
  53: { x: 146, y: 624 },
  60: { x: 170, y: 624 },
  52: { x: 198, y: 624 },
  54: { x: 128, y: 646 },
  38: { x: 128, y: 668 },
  58: { x: 128, y: 688 },
  19: { x: 212, y: 646 },
  39: { x: 212, y: 668 },
  41: { x: 212, y: 688 },
  22: { x: 258, y: 496 },
  36: { x: 258, y: 534 },
  6: { x: 258, y: 568 },
  37: { x: 280, y: 516 },
  49: { x: 280, y: 586 },
  55: { x: 296, y: 556 },
  30: { x: 256, y: 608 },
};

const LINKS: ChannelLink[] = [
  { a: 64, b: 47 },
  { a: 61, b: 24 },
  { a: 63, b: 4 },
  { a: 17, b: 62 },
  { a: 43, b: 23 },
  { a: 11, b: 56 },
  { a: 31, b: 7 },
  { a: 8, b: 1 },
  { a: 33, b: 13 },
  { a: 15, b: 5 },
  { a: 2, b: 14 },
  { a: 46, b: 29 },
  { a: 42, b: 53 },
  { a: 3, b: 60 },
  { a: 9, b: 52 },
  { a: 27, b: 50 },
  { a: 59, b: 6 },
  { a: 25, b: 51 },
  { a: 37, b: 40 },
  { a: 48, b: 16, d: "M80 430 C96 360 108 290 128 242" },
  { a: 57, b: 20, d: "M80 468 C98 400 110 320 128 268" },
  { a: 57, b: 10, d: "M80 468 C100 448 112 420 124 396" },
  { a: 34, b: 57, d: "M128 530 C112 512 96 490 80 468" },
  { a: 20, b: 10, d: "M128 268 C120 320 120 370 124 396" },
  { a: 20, b: 34, d: "M128 268 C116 350 116 470 128 530" },
  { a: 10, b: 34, d: "M124 396 L128 530" },
  { a: 45, b: 21, d: "M212 236 C246 270 274 330 294 380" },
  { a: 12, b: 22, d: "M212 258 C248 320 262 420 258 496" },
  { a: 35, b: 36, d: "M212 280 C268 350 280 450 258 534" },
  { a: 44, b: 26, d: "M80 506 C150 468 210 448 262 424" },
  { a: 32, b: 54, d: "M50 530 L128 646" },
  { a: 28, b: 38, d: "M34 492 L128 668" },
  { a: 18, b: 58, d: "M76 590 L128 688" },
  { a: 19, b: 49, d: "M212 646 C236 630 260 610 280 586" },
  { a: 39, b: 55, d: "M212 668 C258 640 286 600 296 556" },
  { a: 41, b: 30, d: "M212 688 C228 660 242 630 256 608" },
];

function channelPath(link: ChannelLink): string {
  if (link.d) return link.d;
  const from = GATES[link.a];
  const to = GATES[link.b];
  if (!from || !to) return "";
  if (!link.bend) return `M${from.x} ${from.y} L${to.x} ${to.y}`;
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * link.bend;
  const cy = my + (dx / len) * link.bend;
  return `M${from.x} ${from.y} Q${cx} ${cy} ${to.x} ${to.y}`;
}

type Tone = "personality" | "design" | "mixed" | "off";

function toneFor(
  a: number,
  b: number,
  active: boolean,
  personality: Set<number>,
  design: Set<number>,
): Tone {
  if (!active) return "off";
  const sides = [a, b].map((gate) => {
    const inPersonality = personality.has(gate);
    const inDesign = design.has(gate);
    if (inPersonality && inDesign) return "both" as const;
    if (inDesign) return "design" as const;
    if (inPersonality) return "personality" as const;
    return "neutral" as const;
  });
  const used = new Set(sides.filter((side) => side !== "neutral"));
  if (used.has("both") || used.size > 1) return "mixed";
  if (used.has("design")) return "design";
  return "personality";
}

const TONE_STROKE: Record<Tone, string> = {
  personality: "#7c3aed",
  design: "#1e1b4b",
  mixed: "url(#hd-mixed)",
  off: "#e7e5e4",
};

export function HumanDesignBodygraph({
  definedCenters,
  channels = [],
  gates = [],
  personalityGates = [],
  designGates = [],
}: HumanDesignBodygraphProps) {
  const defined = new Set(definedCenters);
  const channelSet = new Set(channels);
  const gateSet = new Set(gates);
  const personality = new Set(personalityGates);
  const design = new Set(designGates);

  const isChannelActive = (a: number, b: number) =>
    channelSet.has(`${a}-${b}`) || channelSet.has(`${b}-${a}`);

  return (
    <figure className="mx-auto w-full max-w-[420px]">
      <svg
        viewBox="0 0 340 716"
        className="h-auto w-full"
        role="img"
        aria-label="Bodygraph mit neun Zentren, Kanälen und Toren"
        shapeRendering="geometricPrecision"
      >
        <defs>
          <pattern
            id="hd-mixed"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(40)"
          >
            <rect width="8" height="8" fill="#1e1b4b" />
            <rect width="4" height="8" fill="#7c3aed" />
          </pattern>
          <pattern
            id="hd-gate-mixed"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(40)"
          >
            <rect width="6" height="6" fill="#1e1b4b" />
            <rect width="3" height="6" fill="#7c3aed" />
          </pattern>
        </defs>

        <ellipse cx="170" cy="54" rx="22" ry="28" fill="#f3e8ff" opacity="0.7" />
        <path
          d="M132 210 C124 270 126 340 132 400 C124 470 126 550 136 630 C144 680 154 704 170 708 C186 704 196 680 204 630 C214 550 216 470 208 400 C214 340 216 270 208 210 C192 186 148 186 132 210 Z"
          fill="#f5f3ff"
        />

        {LINKS.map((link) => {
          if (isChannelActive(link.a, link.b)) return null;
          return (
            <path
              key={`off-${link.a}-${link.b}`}
              d={channelPath(link)}
              fill="none"
              stroke="#d4d4d8"
              strokeWidth={4.25}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
        {LINKS.map((link) => {
          const active = isChannelActive(link.a, link.b);
          if (!active) return null;
          const tone = toneFor(link.a, link.b, true, personality, design);
          return (
            <path
              key={`on-${link.a}-${link.b}`}
              d={channelPath(link)}
              fill="none"
              stroke={TONE_STROKE[tone]}
              strokeWidth={8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}

        {CENTERS.map((center) => {
          const on = defined.has(center.key);
          return (
            <path
              key={center.key}
              d={center.d}
              fill={on ? center.fill : "#ffffff"}
              stroke={on ? "#6d28d9" : "#a8a29e"}
              strokeWidth={on ? 2.25 : 1.5}
              strokeLinejoin="round"
            />
          );
        })}

        {Object.entries(GATES).map(([gateKey, point]) => {
          const gate = Number(gateKey);
          const active = gateSet.has(gate);
          const inPersonality = personality.has(gate);
          const inDesign = design.has(gate);
          const both = inPersonality && inDesign;
          const fill = !active
            ? "none"
            : both
              ? "url(#hd-gate-mixed)"
              : inDesign
                ? "#1e1b4b"
                : "#7c3aed";
          return (
            <g key={gate}>
              {active ? <circle cx={point.x} cy={point.y} r={9.5} fill={fill} /> : null}
              <text
                x={point.x}
                y={point.y}
                textAnchor="middle"
                dominantBaseline="central"
                fill={active ? "#ffffff" : "#78716c"}
                fontSize={active ? 11 : 10}
                fontWeight={active ? 650 : 500}
                fontFamily="inherit"
              >
                {gate}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-black/65">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#7c3aed]" />
          Persönlichkeit
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#1e1b4b]" />
          Design
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{
              background: "repeating-linear-gradient(45deg,#7c3aed 0 3px,#1e1b4b 3px 6px)",
            }}
          />
          Beide
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#d4d4d8]" />
          Kanal nicht aktiv
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-[#6d28d9] bg-[#ddd6fe]" />
          Zentrum definiert
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-[#d6d3d1] bg-white" />
          Zentrum offen
        </span>
      </figcaption>
    </figure>
  );
}
