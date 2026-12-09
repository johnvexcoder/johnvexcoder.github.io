import type { CSSProperties, ReactNode } from "react";

/**
 * The world around the portrait, drawn three times for three screen shapes:
 * "wide" (desktop, copy at both sides), "mid" (tablet) and "small" (phone).
 *
 * One-point perspective with the vanishing point behind the figure, so every line leads to him.
 * Four stations carry the four areas the work covers; a signal travels from the interface side,
 * behind the figure, to the infrastructure side on a shared 6.6 s clock.
 *
 * Safe zone: nothing is drawn over the head or face. The only layer in front of the
 * photograph is the front half of the floor ring, where the legs have already faded out.
 *
 * Layers, back to front, chosen so that what changes every frame is small and separate:
 *   light    plain elements (glow, beams)            opacity only, composited
 *   sky      skyline and horizon                     never repaints; drifts for parallax
 *   mid      floor, traces, ring, chips              drawn once
 *   signals  the travelling pulses                   a handful of strokes
 *   stations one small drawing each                  repaint only their own box
 */
export type Variant = "wide" | "mid" | "small";
type Kind = "interface" | "application" | "infrastructure" | "operations";

const SPEC = {
  wide: { w: 1200, h: 620, vx: 600, vy: 360, spread: 150, count: 9, rows: [1.1, 1.36, 1.8, 2.55, 4, 7.4], ring: [600, 572, 252, 30], laptop: [442, 330, 100] },
  mid: { w: 720, h: 540, vx: 360, vy: 310, spread: 118, count: 7, rows: [1.1, 1.4, 1.95, 3, 5.4], ring: [360, 496, 214, 26], laptop: [225, 286, 80] },
  small: { w: 390, h: 410, vx: 195, vy: 238, spread: 84, count: 6, rows: [1.12, 1.5, 2.3, 4], ring: [195, 374, 178, 20], laptop: [93, 217, 62] },
} as const;

const i = (n: number) => ({ "--i": n }) as CSSProperties;
const at = (seconds: number) => ({ animationDelay: `${seconds}s` }) as CSSProperties;
/** Repeatable pseudo-random value in 0..1, so the skyline is identical on every build. */
const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** A circuit trace: its path, when in the cycle a pulse crosses it (seconds), and whether that pulse is amber. */
type TraceDef = [d: string, delay: number, amber?: boolean];
const TRACES: Record<Variant, TraceDef[]> = {
  wide: [
    // Interface → Application → (behind the figure) → Infrastructure → Operations
    ["M100 558H228L276 534H292", 0.2, true],
    ["M292 534H398L440 508H500", 1.2, true],
    ["M700 508H760L802 534H908", 2.5, true],
    ["M908 534H924L972 558H1100", 3.5, true],
    // Code leaves the laptop; a shell reaches the servers
    ["M440 270V226", 1.9],
    ["M804 226V292L862 350H908V398", 4.3],
  ],
  mid: [
    ["M61 309V370", 0.2, true],
    ["M135 430H176L210 404H262", 1.2, true],
    ["M458 404H510L544 430H585", 2.5, true],
    ["M659 370V309", 3.5, true],
  ],
  small: [
    ["M40 116V150L24 168V238H96", 0.6, true],
    ["M294 238H366V168L350 150V116", 2.5, true],
  ],
};

/* ---------- Far layer: light, skyline, horizon ---------- */
function Sky({ v }: { v: Variant }) {
  const { w, h, vy } = SPEC[v];
  const step = w / (v === "small" ? 26 : 46);
  // Kept low so it stays a horizon line of buildings and never reaches the copy above it.
  const tallest = v === "wide" ? 17 : v === "mid" ? 20 : 15;
  const bars: ReactNode[] = [];
  for (let n = 0, x = -w * 0.9; x < w * 1.9; n++, x += step) {
    const height = 4 + noise(n) * noise(n + 60) * tallest * 1.7;
    const width = step * (0.68 + noise(n + 20) * 0.3);
    bars.push(<rect key={n} x={x.toFixed(1)} y={(vy - height).toFixed(1)} width={width.toFixed(1)} height={height.toFixed(1)} />);
    if (n % 6 === 2 && height > 9) bars.push(<rect key={`l${n}`} className="hx-sky__light" x={(x + width / 2 - 1).toFixed(1)} y={(vy - height + 3).toFixed(1)} width="2" height="2" />);
  }
  return (
    <svg className="hx hx--sky" viewBox={`0 0 ${w} ${h}`} focusable="false">
      <defs>
        <linearGradient id={`hx-hz-${v}`} gradientUnits="userSpaceOnUse" x1={-w * 0.4} y1="0" x2={w * 1.4} y2="0">
          <stop offset="0" stopColor="#76B7FF" stopOpacity="0" />
          <stop offset=".5" stopColor="#A9D2FF" stopOpacity=".95" />
          <stop offset="1" stopColor="#76B7FF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="hx-sky">{bars}</g>
      <path className="hx-horizon" d={`M${-w} ${vy}H${2 * w}`} stroke={`url(#hx-hz-${v})`} pathLength={1} data-draw />
    </svg>
  );
}

/**
 * Atmosphere behind everything: a glow at the vanishing point and vertical beams.
 * Plain elements rather than SVG, so their slow breathing is composited and repaints nothing.
 */
function Light({ v }: { v: Variant }) {
  const { w, h, vx, vy } = SPEC[v];
  const beams = v === "small" ? [[-70, 26], [52, 20]] : [[-128, 46], [-22, 34], [92, 30]];
  return (
    <div className="hero__light">
      {beams.map(([dx, width], n) => (
        <i key={dx} data-ambient style={{ left: pct(vx + dx, w), width: pct(width, w), height: pct(vy, h), ...i(n) }} />
      ))}
    </div>
  );
}

/* ---------- The floor: perspective grid converging behind the figure ---------- */
function Floor({ v }: { v: Variant }) {
  const { w, h, vx, vy, spread, count, rows } = SPEC[v];
  const radials: number[] = [];
  for (let k = -count; k <= count; k++) radials.push(vx + k * spread);
  return (
    <g className="hx-floor">
      <defs>
        <linearGradient id={`hx-fl-${v}`} gradientUnits="userSpaceOnUse" x1="0" y1={vy} x2="0" y2={h}>
          <stop offset="0" stopColor="#76B7FF" stopOpacity="0" />
          <stop offset=".2" stopColor="#76B7FF" stopOpacity=".17" />
          <stop offset=".82" stopColor="#76B7FF" stopOpacity=".21" />
          <stop offset="1" stopColor="#76B7FF" stopOpacity=".06" />
        </linearGradient>
      </defs>
      {radials.map((x) => (
        <path key={x} d={`M${vx} ${vy}L${x} ${h}`} stroke={`url(#hx-fl-${v})`} pathLength={1} data-draw />
      ))}
      {rows.map((z) => (
        <path key={z} className="hx-floor__row" d={`M${-w} ${(vy + (h - vy) / z).toFixed(1)}H${2 * w}`} style={{ opacity: Number((0.08 + 0.22 / z).toFixed(2)) }} pathLength={1} data-draw />
      ))}
    </g>
  );
}

/**
 * The ring he stands in. The back half is drawn behind the figure, the front half in front of the faded legs.
 * `part` separates what is drawn once ("still") from what moves ("moving"), so they can sit in different layers.
 */
function Ring({ v, half, part }: { v: Variant; half: "back" | "front"; part: "still" | "moving" }) {
  const [cx, cy, rx, ry] = SPEC[v].ring;
  const arc = (a: number, b: number) => (half === "back" ? `M${cx - a} ${cy}A${a} ${b} 0 0 1 ${cx + a} ${cy}` : `M${cx + a} ${cy}A${a} ${b} 0 0 1 ${cx - a} ${cy}`);
  const sign = half === "back" ? -1 : 1;
  const mark = (deg: number) => {
    const t = (deg * Math.PI) / 180;
    const x = (cx + rx * Math.cos(t)).toFixed(1);
    const y = (cy + sign * ry * Math.sin(t)).toFixed(1);
    return <path key={deg} className="hx-ring__node" d={`M${x} ${y}m0-4l4 4-4 4-4-4z`} data-pop />;
  };
  if (part === "moving")
    return (
      <>
        <path className="hx-ring__dash" d={arc(rx * 0.7, ry * 0.7)} data-ambient />
        <path className="hx-ring__comet" d={arc(rx, ry)} pathLength={1} data-ambient style={at(half === "back" ? 0 : 3.3)} />
      </>
    );
  return (
    <>
      {half === "back" && <ellipse className="hx-ring__glow" cx={cx} cy={cy} rx={rx * 0.86} ry={ry * 1.5} fill={`url(#hx-pad-${v})`} />}
      <path className="hx-ring__line" d={arc(rx, ry)} pathLength={1} data-draw />
      {(half === "back" ? [24, 156] : [38, 142]).map(mark)}
    </>
  );
}

/* ---------- Stations: one per area of the work ---------- */
const titles: Record<Kind, string> = { interface: "Interface", application: "Application", infrastructure: "Infrastructure", operations: "Operations" };

const contents: Record<Kind, ReactNode> = {
  // A page assembling itself, with the action button in amber.
  interface: (
    <>
      <rect className="hx-blk" x="12" y="34" width="98" height="34" rx="5" />
      <path className="hx-blk__art" d="M20 60l14-14 10 9 8-6 14 11" />
      <path className="hx-ln hx-build" d="M14 80H104" pathLength={1} data-ambient style={i(0)} />
      <path className="hx-ln hx-build" d="M14 91H82" pathLength={1} data-ambient style={i(1)} />
      <rect className="hx-cta" x="12" y="101" width="46" height="15" rx="5" data-ambient />
      <rect className="hx-blk" x="120" y="34" width="44" height="82" rx="5" />
      <path className="hx-ln hx-ln--dim" d="M128 46H156M128 56H148M128 66H156M128 76H144" />
      <path className="hx-cursor" d="M0 0l10 4.4-4 1.6-1.6 4z" data-ambient />
    </>
  ),
  // A request moving from the screen through the API to the database.
  application: (
    <>
      <path className="hx-link" d="M50 54H69M107 54H126" />
      <rect className="hx-node" x="12" y="40" width="38" height="28" rx="6" />
      <text className="hx-node__t" x="31" y="58.5" textAnchor="middle">UI</text>
      <rect className="hx-node hx-node--on" x="69" y="40" width="38" height="28" rx="6" />
      <text className="hx-node__t" x="88" y="58.5" textAnchor="middle">API</text>
      <path className="hx-node" d="M126 46c0-3.4 8.5-6 19-6s19 2.6 19 6v17c0 3.4-8.5 6-19 6s-19-2.6-19-6z" />
      <path className="hx-link" d="M126 46c0 3.4 8.5 6 19 6s19-2.6 19-6" />
      <text className="hx-node__t" x="145" y="65.5" textAnchor="middle">DB</text>
      <path className="hx-dot" d="M50 54H69" pathLength={1} data-ambient style={i(0)} />
      <path className="hx-dot" d="M107 54H126" pathLength={1} data-ambient style={i(1)} />
      <path className="hx-ln hx-ln--code hx-build" d="M14 86H58" pathLength={1} data-ambient style={i(0)} />
      <path className="hx-ln hx-ln--code hx-build" d="M24 97H102" pathLength={1} data-ambient style={i(1)} />
      <path className="hx-ln hx-ln--code hx-build" d="M24 108H78" pathLength={1} data-ambient style={i(2)} />
    </>
  ),
  // Three servers with status lights that take turns.
  infrastructure: (
    <>
      {[0, 1, 2].map((row) => {
        const y = 34 + row * 29;
        return (
          <g key={row}>
            <rect className="hx-unit" x="12" y={y} width="152" height="23" rx="5" />
            <circle className="hx-led" cx="25" cy={y + 11.5} r="2.8" data-ambient style={i(row)} />
            <circle className="hx-led hx-led--b" cx="36" cy={y + 11.5} r="2.8" />
            <path className="hx-ln hx-ln--dim" d={`M50 ${y + 11.5}H${92 + row * 9}`} />
            <path className="hx-vent" d={`M128 ${y + 7}v9m7-9v9m7-9v9m7-9v9m7-9v9`} />
          </g>
        );
      })}
    </>
  ),
  // A trend line that redraws, with a live marker and a row of checks.
  operations: (
    <>
      <path className="hx-area" d="M12 94L36 78 60 85 86 60 110 69 136 46 164 53V94Z" />
      <path className="hx-chart" d="M12 94L36 78 60 85 86 60 110 69 136 46 164 53" pathLength={1} data-ambient />
      <circle className="hx-live" cx="164" cy="53" r="3.6" data-ambient />
      {Array.from({ length: 12 }, (_, n) => (
        <rect key={n} className="hx-tick" x={12 + n * 13} y="104" width="9" height="12" rx="2.5" />
      ))}
      {/* One highlight steps along the row of checks. */}
      <path className="hx-scan" d="M12 110H168" data-ambient />
    </>
  ),
};

type StationDef = { kind: Kind; x: number; y: number; s?: number; beat: number; far?: boolean; floating?: boolean };
/** `beat` is when the travelling signal reaches the station, in seconds into the cycle. */
const STATIONS: Record<Variant, StationDef[]> = {
  wide: [
    { kind: "application", x: 222, y: 398, s: 0.8, beat: 1.1, far: true },
    { kind: "infrastructure", x: 837, y: 398, s: 0.8, beat: 3.4, far: true },
    { kind: "interface", x: 12, y: 388, beat: 0.1 },
    { kind: "operations", x: 1012, y: 388, beat: 4.4 },
  ],
  mid: [
    { kind: "interface", x: 8, y: 232, s: 0.6, beat: 0.1, floating: true, far: true },
    { kind: "application", x: 8, y: 370, s: 0.72, beat: 1.1 },
    { kind: "infrastructure", x: 585, y: 370, s: 0.72, beat: 3.4 },
    { kind: "operations", x: 606, y: 232, s: 0.6, beat: 4.4, floating: true, far: true },
  ],
  small: [
    { kind: "interface", x: 4, y: 44, s: 0.56, beat: 0.1, floating: true },
    { kind: "infrastructure", x: 283, y: 44, s: 0.56, beat: 3.4, floating: true },
  ],
};
const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;

/** A station is its own small drawing, so its looping details repaint a 180 px box and nothing else. */
function Station({ v, kind, x, y, s = 1, beat, far, floating }: StationDef & { v: Variant }) {
  const { w, h } = SPEC[v];
  return (
    <svg
      className={`hx-stn hx-st--${kind}${far ? " hx-st--far" : ""}`}
      viewBox="-4 -4 184 188"
      style={{ left: pct(x - 4 * s, w), top: pct(y - 4 * s, h), width: pct(184 * s, w) }}
      focusable="false"
    >
      <g data-pop>
        {!floating && (
          <>
            <path className="hx-st__cone" d="M24 128L40 170H136L152 128Z" />
            <ellipse className="hx-st__pad" cx="88" cy="170" rx="60" ry="8" />
            <ellipse className="hx-st__pad hx-st__pad--in" cx="88" cy="170" rx="30" ry="4" />
          </>
        )}
        <rect className="hx-st__panel" width="176" height="128" rx="10" />
        <path className="hx-st__bar" d="M0 24H176" />
        <text className="hx-st__title" x="12" y="16.6">
          {titles[kind]}
        </text>
        <circle className="hx-st__beat" cx="162" cy="12" r="3.2" data-ambient style={at(beat)} />
        {contents[kind]}
      </g>
    </svg>
  );
}

function Chip({ x, y, d }: { x: number; y: number; d: string }) {
  return (
    <g transform={`translate(${x} ${y})`} className="hx-chip">
      <g data-pop>
        <rect width="64" height="36" rx="9" />
        <path d={d} />
      </g>
    </g>
  );
}

/** Drawn once: floor, traces, the ring he stands in, and the two chips beside his shoulders. */
function Mid({ v }: { v: Variant }) {
  const { w, h } = SPEC[v];
  const [lx, ly, lr] = SPEC[v].laptop;
  return (
    <svg className="hx hx--mid" viewBox={`0 0 ${w} ${h}`} focusable="false">
      <defs>
        <radialGradient id={`hx-pad-${v}`}>
          <stop offset="0" stopColor="#76B7FF" stopOpacity=".3" />
          <stop offset="1" stopColor="#76B7FF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`hx-lap-${v}`}>
          <stop offset="0" stopColor="#9CCBFF" stopOpacity=".3" />
          <stop offset="1" stopColor="#76B7FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Floor v={v} />
      <circle className="hx-laptop" cx={lx} cy={ly} r={lr} fill={`url(#hx-lap-${v})`} />
      <Ring v={v} half="back" part="still" />
      {TRACES[v].map(([d]) => (
        <path key={d} className="hx-trace" d={d} pathLength={1} data-draw />
      ))}
      {v === "wide" && (
        <>
          <Chip x={408} y={190} d="M25 12l-7 6 7 6M39 12l7 6-7 6M35 9l-6 18" />
          <Chip x={772} y={190} d="M21 12l7 6-7 6M33 24h12" />
        </>
      )}
    </svg>
  );
}

/** Everything that travels: one pulse per trace and the comet on the ring. A few strokes in a layer of their own. */
function Signals({ v }: { v: Variant }) {
  const { w, h } = SPEC[v];
  return (
    <svg className="hx hx--sig" viewBox={`0 0 ${w} ${h}`} focusable="false">
      {TRACES[v].map(([d, delay, amber]) => (
        <path key={d} className={amber ? "hx-hop hx-hop--amber" : "hx-hop"} d={d} pathLength={1} data-ambient style={at(delay)} />
      ))}
      <Ring v={v} half="back" part="moving" />
    </svg>
  );
}

function Front({ v }: { v: Variant }) {
  const { w, h } = SPEC[v];
  return (
    <svg className="hx hx--front" viewBox={`0 0 ${w} ${h}`} focusable="false">
      <Ring v={v} half="front" part="still" />
      <Ring v={v} half="front" part="moving" />
    </svg>
  );
}

const variants: Variant[] = ["wide", "mid", "small"];

/** Everything behind the photograph. Each screen shape gets its own composition; CSS shows one. */
export function HeroBack() {
  return (
    <>
      {variants.map((v) => (
        <div key={v} className={`hero__world hero__world--${v}`} aria-hidden="true">
          <Light v={v} />
          <Sky v={v} />
          <Mid v={v} />
          <Signals v={v} />
          {STATIONS[v].map((station) => (
            <Station key={station.kind} v={v} {...station} />
          ))}
        </div>
      ))}
    </>
  );
}

/** The little that passes in front of the photograph: the near half of the floor ring. */
export function HeroFront() {
  return (
    <>
      {variants.map((v) => (
        <div key={v} className={`hero__world hero__world--front hero__world--${v}`} aria-hidden="true">
          <Front v={v} />
        </div>
      ))}
    </>
  );
}
