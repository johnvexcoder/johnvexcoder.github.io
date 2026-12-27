import { media, type Project } from "@/lib/content";
import Diagram, { hasDiagram } from "./Diagram";
import ScrollPreview from "./ScrollPreview";

type Props = { project: Project; index?: number; sizes: string; maxWidth?: number; priority?: boolean; compact?: boolean; decorative?: boolean; natural?: boolean };

/**
 * A project's visual in a browser-style frame: the real screenshot (travelling when it is a full page),
 * or an original conceptual diagram when no screenshot is published for that project. Screenshots always carry
 * their alternative text; `decorative` hides only the diagram, whose drawing says nothing the card does not.
 */
export default function Shot({ project, index = 0, sizes, maxWidth = Infinity, priority, compact, decorative, natural }: Props) {
  const shot = project.shots[index];
  const address = project.links.demo && project.links.demoKind === "live" ? project.links.demo.replace(/^https?:\/\//, "").replace(/\/$/, "") : project.name;
  let body;
  if (shot) {
    const entry = media(shot.media);
    const all = entry.variants.filter((v) => v.format === "webp");
    const capped = all.filter((v) => (v.width ?? 0) <= maxWidth);
    const variants = (capped.length ? capped : all.slice(0, 1)).map((v) => ({ src: v.src, width: v.width }));
    const ratio = entry.height! / entry.width!;
    // Logo-like artwork is shown whole; wide screenshots fill the frame; anything taller travels.
    const fit = entry.width! <= 512 ? "contain" : ratio <= 0.66 || (natural && entry.kind !== "fullpage") ? "cover" : "scroll";
    body = <ScrollPreview variants={variants} width={entry.width!} height={entry.height!} alt={shot.alt} sizes={sizes} priority={priority} fit={fit} />;
  } else if (hasDiagram(project.id)) {
    body = (
      <div className="shot__view shot__view--diagram">
        <Diagram id={project.id} compact={compact} decorative={decorative} />
      </div>
    );
  } else return null;
  return (
    <div className="shot" data-kind={shot ? media(shot.media).kind : "diagram"} data-natural={natural && shot && media(shot.media).kind !== "fullpage" ? "" : undefined} style={natural && shot && media(shot.media).kind !== "fullpage" ? { ["--ratio" as string]: `${media(shot.media).width} / ${media(shot.media).height}` } : undefined}>
      <div className="shot__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{shot ? address : "Conceptual diagram"}</span>
      </div>
      {body}
    </div>
  );
}
