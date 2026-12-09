import type { ReactNode } from "react";
import { Node, Wire } from "@/components/ui/svg";

/**
 * Original conceptual diagrams for projects without a published screenshot.
 * They explain how the parts relate. Nothing in them is a live reading or a measured value.
 */
type Spec = { title: string; desc: string; art: ReactNode };

const Terminal = ({ h, label }: { h: number; label: string }) => (
  <g data-pop className="term">
    <rect x="24" y="28" width="592" height={h} rx="12" />
    <path d="M24 60H616" />
    <circle cx="46" cy="44" r="4" />
    <circle cx="62" cy="44" r="4" />
    <circle cx="78" cy="44" r="4" />
    <text x="320" y="49" textAnchor="middle" className="dg-cap">
      {label}
    </text>
  </g>
);

const practice = "learn the line, then let it run";
const distros = ["Fedora", "Debian", "Ubuntu", "Arch"];

const specs: Record<string, Spec> = {
  "homelab-os": {
    title: "How Nexora Lab connects its parts",
    desc: "A Linux host, a Proxmox guest and a Docker workload report to Nexora Lab, which presents telemetry history and a topology view.",
    art: (
      <>
        <Wire d="M174 75H212V185H250" signal />
        <Wire d="M174 200H250" signal delay={1.3} />
        <Wire d="M174 325H212V215H250" signal delay={2.6} />
        <Wire d="M390 185H424V105H456" signal delay={0.9} />
        <Wire d="M390 215H424V295H456" signal delay={2.1} />
        <Node x={24} y={44} w={150} h={62} title="Linux host" sub="metrics" />
        <Node x={24} y={169} w={150} h={62} title="Proxmox guest" sub="virtual machine" />
        <Node x={24} y={294} w={150} h={62} title="Docker workload" sub="containers" />
        <Node x={250} y={150} w={140} h={100} title="Nexora Lab" sub="dashboard" strong />
        <g data-pop className="node">
          <rect x="456" y="40" width="160" height="130" rx="10" />
          <text x="472" y="66" className="node__t node__t--s">
            Telemetry history
          </text>
          <path className="dg-area" d="M472 150V132l22-12 20 7 22-24 20 9 22-22 22 8V150Z" />
          <path className="dg-line" d="M472 132l22-12 20 7 22-24 20 9 22-22 22 8" pathLength={1} data-draw />
        </g>
        <g data-pop className="node">
          <rect x="456" y="230" width="160" height="130" rx="10" />
          <text x="472" y="256" className="node__t node__t--s">
            Topology
          </text>
          <path className="wire" d="M492 310L538 284M492 310L538 336M538 284L588 310M538 336L588 310" />
          <circle className="dg-dot" cx="492" cy="310" r="7" />
          <circle className="dg-dot" cx="538" cy="284" r="6" />
          <circle className="dg-dot" cx="538" cy="336" r="6" />
          <circle className="dg-dot dg-dot--on" cx="588" cy="310" r="7" data-ambient />
        </g>
      </>
    ),
  },
  "homelab-agent": {
    title: "What Nexora Agent collects and where it sends it",
    desc: "Host, container, sensor and disk information is collected by plugins in Nexora Agent and reported outbound to Nexora Lab.",
    art: (
      <>
        <Wire d="M156 61H206V170H236" signal />
        <Wire d="M156 151H186V190H236" signal delay={1} />
        <Wire d="M156 241H186V210H236" signal delay={2} />
        <Wire d="M156 331H206V230H236" signal delay={3} />
        <Wire d="M406 200H486" signal delay={1.5} dur={3} />
        <Node x={24} y={36} w={132} h={50} title="Host" small />
        <Node x={24} y={126} w={132} h={50} title="Containers" small />
        <Node x={24} y={216} w={132} h={50} title="Sensors" small />
        <Node x={24} y={306} w={132} h={50} title="Disks" small />
        <g data-pop className="node node--strong">
          <rect x="236" y="130" width="170" height="140" rx="10" />
          <text x="321" y="176" textAnchor="middle" className="node__t">
            Nexora Agent
          </text>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} className="dg-chip" x={257 + i * 22} y={200} width="16" height="16" rx="4" />
          ))}
          <text x="321" y="244" textAnchor="middle" className="node__s">
            six collection plugins
          </text>
        </g>
        <text x="446" y="188" textAnchor="middle" className="dg-cap">
          outbound
        </text>
        <Node x={486} y={160} w={130} h={80} title="Nexora Lab" sub="receives reports" />
      </>
    ),
  },
  "python-keybr": {
    title: "How a Python-Keybr practice session works",
    desc: "A terminal practice line is typed letter by letter. The trainer offers six practice modes, gives live feedback and keeps progress on the device, unlocking letters as accuracy improves.",
    art: (
      <>
        <Terminal h={200} label="python-keybr" />
        <clipPath id="keybr-typed">
          <rect className="keybr__reveal" x="56" y="84" width="372" height="40" data-ambient />
        </clipPath>
        <text x="56" y="112" className="keybr__line" textLength="372" lengthAdjust="spacingAndGlyphs">
          {practice}
        </text>
        <text x="56" y="112" className="keybr__line keybr__line--typed" textLength="372" lengthAdjust="spacingAndGlyphs" clipPath="url(#keybr-typed)">
          {practice}
        </text>
        <rect className="keybr__caret" x="56" y="90" width="2" height="28" data-ambient />
        <text x="56" y="160" className="dg-cap">
          letters unlocked as accuracy improves
        </text>
        {"enitrl".split("").map((letter, i) => (
          <g key={letter} className="keybr__key keybr__key--on">
            <rect x={56 + i * 40} y={172} width="32" height="32" rx="7" />
            <text x={72 + i * 40} y={194} textAnchor="middle">
              {letter}
            </text>
          </g>
        ))}
        {"sauod".split("").map((letter, i) => (
          <g key={letter} className="keybr__key">
            <rect x={296 + i * 40} y={172} width="32" height="32" rx="7" />
            <text x={312 + i * 40} y={194} textAnchor="middle">
              {letter}
            </text>
          </g>
        ))}
        <Wire d="M112 228V300" signal />
        <Wire d="M320 228V300" signal delay={1.2} />
        <Wire d="M528 228V300" signal delay={2.4} />
        <Node x={24} y={300} w={176} h={62} title="Practice modes" sub="six, plus key diagnostics" small />
        <Node x={232} y={300} w={176} h={62} title="Live feedback" sub="speed, accuracy, per letter" small />
        <Node x={440} y={300} w={176} h={62} title="Local progress" sub="kept on the device" small />
      </>
    ),
  },
  distrozsh: {
    title: "How DistroZSH builds its prompt",
    desc: "DistroZSH detects the Linux distribution, applies a matching prompt theme and a chosen layout, and can be removed again by its installer.",
    art: (
      <>
        <Terminal h={150} label="zsh" />
        {distros.map((name, i) => (
          <g key={name} className="zsh__distro" data-ambient style={{ animationDelay: `${i * 3}s` }} data-first={i === 0 ? "" : undefined}>
            <rect x="56" y="92" width="104" height="34" rx="8" />
            <text x="108" y="115" textAnchor="middle">
              {name}
            </text>
          </g>
        ))}
        <text x="176" y="115" className="zsh__path">
          ~/projects
        </text>
        <text x="296" y="115" className="zsh__mark">
          ❯
        </text>
        <text x="320" y="115" className="zsh__ghost">
          git status
        </text>
        <text x="56" y="156" className="dg-cap">
          the prompt follows the distribution it runs on
        </text>
        <Wire d="M112 178V250" signal />
        <Wire d="M200 282H232" />
        <Wire d="M408 282H440" />
        <Node x={24} y={250} w={176} h={64} title="Detect the distro" small />
        <Node x={232} y={250} w={176} h={64} title="Apply a theme" sub="21 distro themes" small />
        <Node x={440} y={250} w={176} h={64} title="Choose a layout" small />
        <text x="320" y="352" textAnchor="middle" className="dg-cap">
          installs and uninstalls cleanly, without a shell framework
        </text>
      </>
    ),
  },
};

export const hasDiagram = (id: string) => id in specs;

export default function Diagram({ id, compact, decorative }: { id: string; compact?: boolean; decorative?: boolean }) {
  const spec = specs[id];
  if (!spec) return null;
  const label = decorative ? { "aria-hidden": true } : { role: "img", "aria-labelledby": `dg-${id}-t dg-${id}-d` };
  return (
    <svg className={compact ? "dg dg--compact" : "dg"} viewBox="0 0 640 400" data-draw-group data-watch focusable="false" {...label}>
      {!decorative && <title id={`dg-${id}-t`}>{spec.title}</title>}
      {!decorative && <desc id={`dg-${id}-d`}>{spec.desc}</desc>}
      {spec.art}
    </svg>
  );
}

export const diagramCaption = (id: string) => specs[id]?.desc ?? "";
