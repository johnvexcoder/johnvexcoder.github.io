import "@/app/project-schematic.css";
import type { Project } from "@/lib/content";

type Flow = { inputs: string[]; hub: string; outputs: string[] };

// Every label restates the project's published description; nothing is measured or invented.
const flows: Record<string, Flow> = {
  "homelab-os": {
    inputs: ["Linux hosts", "Proxmox guests", "Docker workloads"],
    hub: "Nexora Lab",
    outputs: ["Telemetry", "History", "Topology"],
  },
  "homelab-agent": {
    inputs: ["Host", "Container", "Sensor", "Disk"],
    hub: "Nexora Agent",
    outputs: ["Nexora Lab"],
  },
};

const W = 640;
const H = 300;
const BOX_W = 172;
const BOX_H = 38;
const HUB_W = 156;
const HUB_H = 62;
const column = (count: number) =>
  Array.from({ length: count }, (_, i) => (H / (count + 1)) * (i + 1));

function FlowDiagram({ flow }: { flow: Flow }) {
  const hubX = (W - HUB_W) / 2;
  const hubY = (H - HUB_H) / 2;
  const leftX = 16;
  const rightX = W - 16 - BOX_W;
  const curve = (x1: number, y1: number, x2: number, y2: number) => {
    const mid = (x1 + x2) / 2;
    return `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`;
  };
  return (
    <svg
      className="schematic-graphic"
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
      focusable="false"
    >
      <g className="schematic-links">
        {column(flow.inputs.length).map((y) => (
          <path
            key={`in-${y}`}
            pathLength={1}
            d={curve(leftX + BOX_W, y, hubX, H / 2)}
          />
        ))}
        {column(flow.outputs.length).map((y) => (
          <path
            key={`out-${y}`}
            pathLength={1}
            d={curve(hubX + HUB_W, H / 2, rightX, y)}
          />
        ))}
      </g>
      {flow.inputs.map((label, i) => {
        const y = column(flow.inputs.length)[i];
        return (
          <g key={label} className="schematic-node">
            <rect
              x={leftX}
              y={y - BOX_H / 2}
              width={BOX_W}
              height={BOX_H}
              rx={8}
            />
            <text x={leftX + 14} y={y + 4}>
              {label}
            </text>
          </g>
        );
      })}
      <g className="schematic-hub">
        <rect x={hubX} y={hubY} width={HUB_W} height={HUB_H} rx={12} />
        <text x={W / 2} y={H / 2 + 5} textAnchor="middle">
          {flow.hub}
        </text>
      </g>
      {flow.outputs.map((label, i) => {
        const y = column(flow.outputs.length)[i];
        return (
          <g key={label} className="schematic-node schematic-output">
            <rect
              x={rightX}
              y={y - BOX_H / 2}
              width={BOX_W}
              height={BOX_H}
              rx={8}
            />
            <text x={rightX + 14} y={y + 4}>
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function TerminalDiagram({ project }: { project: Project }) {
  const keybr = project.id === "python-keybr";
  const panels = keybr
    ? ["Practice", "Timing feedback", "Keyboard diagnostics"]
    : ["Layout", "Layout", "Layout"];
  const rows = [10, 9, 7];
  return (
    <svg
      className="schematic-graphic"
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
      focusable="false"
    >
      <g className="schematic-node schematic-window">
        <rect x={22} y={16} width={W - 44} height={H - 32} rx={12} />
        <path className="schematic-rule" d={`M22 48H${W - 22}`} />
        <circle cx={42} cy={32} r={4} />
        <circle cx={56} cy={32} r={4} />
        <circle cx={70} cy={32} r={4} />
        <text x={W / 2} y={36} textAnchor="middle">
          {keybr ? "curses interface" : "zsh"}
        </text>
      </g>
      {keybr ? (
        <>
          {panels.map((label, i) => (
            <g key={label} className="schematic-node">
              <rect x={46 + i * 186} y={70} width={170} height={58} rx={8} />
              <text x={60 + i * 186} y={104}>
                {label}
              </text>
            </g>
          ))}
          <g className="schematic-keys">
            {rows.map((count, r) =>
              Array.from({ length: count }, (_, k) => {
                const size = 40;
                const gap = 8;
                const width = count * size + (count - 1) * gap;
                const x = (W - width) / 2 + k * (size + gap);
                return (
                  <rect
                    key={`${r}-${k}`}
                    className={r === 1 && k === 3 ? "is-active" : undefined}
                    x={x}
                    y={150 + r * 40}
                    width={size}
                    height={32}
                    rx={6}
                  />
                );
              }),
            )}
          </g>
        </>
      ) : (
        <>
          <g className="schematic-hub">
            <rect x={46} y={74} width={238} height={40} rx={8} />
            <text x={60} y={99}>
              distribution-aware prompt
            </text>
          </g>
          <path className="schematic-caret" d="M300 80V108" />
          <g className="schematic-links">
            <path pathLength={1} d="M165 114V150" />
          </g>
          {panels.map((label, i) => {
            const x = 46 + i * 186;
            return (
              <g key={`${label}-${i}`} className="schematic-node">
                <rect x={x} y={150} width={170} height={106} rx={8} />
                <text x={x + 14} y={174}>
                  {`${label} ${String.fromCharCode(65 + i)}`}
                </text>
                <rect
                  className="schematic-bar"
                  x={x + 14}
                  y={190 + (i === 1 ? 24 : 0)}
                  width={i === 2 ? 70 : 120}
                  height={10}
                  rx={5}
                />
                <rect
                  className="schematic-bar"
                  x={x + 14 + (i === 2 ? 80 : 0)}
                  y={i === 1 ? 190 : i === 2 ? 190 : 210}
                  width={i === 2 ? 62 : 90}
                  height={10}
                  rx={5}
                />
              </g>
            );
          })}
        </>
      )}
    </svg>
  );
}

/** The diagram alone, for thumbnails that caption it themselves. */
export function SchematicGraphic({ project }: { project: Project }) {
  const flow = flows[project.id];
  return flow ? (
    <FlowDiagram flow={flow} />
  ) : (
    <TerminalDiagram project={project} />
  );
}

/**
 * Stand-in for projects without a publishable screenshot: a diagram of what the
 * project connects, built only from its published description and labelled as such.
 */
export default function ProjectSchematic({ project }: { project: Project }) {
  const flow = flows[project.id];
  return (
    <div
      className="project-symbol project-schematic"
      data-schematic={flow ? "flow" : "terminal"}
    >
      <div className="schematic-stage">
        {flow ? (
          <FlowDiagram flow={flow} />
        ) : (
          <TerminalDiagram project={project} />
        )}
      </div>
      <div className="schematic-caption">
        <strong>{project.name}</strong>
        <span>
          {project.category === "CLI"
            ? "Terminal-native software"
            : project.imageWithheld
              ? "Self-hosted infrastructure dashboard"
              : "Dedicated telemetry service"}
        </span>
        <small>
          {project.imageWithheld
            ? "Architecture diagram · private telemetry screenshot withheld"
            : "Architecture diagram · no screenshot provided"}
        </small>
      </div>
    </div>
  );
}
