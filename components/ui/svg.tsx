import type { CSSProperties, ReactNode } from "react";

/** A connector that draws itself in. With `signal`, a pulse keeps travelling along it while on screen. */
export function Wire({ d, signal, delay = 0, dur, amber }: { d: string; signal?: boolean; delay?: number; dur?: number; amber?: boolean }) {
  const style: CSSProperties = { animationDelay: `${delay}s`, ...(dur ? { animationDuration: `${dur}s` } : null) };
  return (
    <>
      <path className="wire" d={d} pathLength={1} data-draw />
      {signal && <path className={amber ? "sig sig--amber" : "sig"} d={d} pathLength={1} data-ambient style={style} />}
    </>
  );
}

type NodeProps = { x: number; y: number; w: number; h: number; title: string; sub?: string; strong?: boolean; children?: ReactNode; small?: boolean };

/** A labelled block in a diagram. */
export function Node({ x, y, w, h, title, sub, strong, children, small }: NodeProps) {
  return (
    <g data-pop className={strong ? "node node--strong" : "node"}>
      <rect x={x} y={y} width={w} height={h} rx={10} />
      <text x={x + w / 2} y={y + h / 2 + (sub ? -4 : 5)} textAnchor="middle" className={small ? "node__t node__t--s" : "node__t"}>
        {title}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle" className="node__s">
          {sub}
        </text>
      )}
      {children}
    </g>
  );
}
