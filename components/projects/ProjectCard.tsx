import { ArrowUpRight } from "lucide-react";
import A from "@/components/ui/A";
import { projectKind, type Project } from "@/lib/content";
import Shot from "./Shot";

type Props = { project: Project; wide?: boolean; priority?: boolean; heading?: "h2" | "h3"; location: string; reveal?: boolean };

/** Whole-card link to a case study. The amber corner mark is the clickability cue. */
export default function ProjectCard({ project, wide, priority, heading: Tag = "h3", location, reveal = true }: Props) {
  return (
    <article className={wide ? "pcard pcard--wide card card--link" : "pcard card card--link"} data-reveal={reveal ? "" : undefined}>
      <Shot
        project={project}
        sizes={wide ? "(max-width: 700px) 92vw, (max-width: 1100px) 60vw, 760px" : "(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 372px"}
        maxWidth={wide ? 960 : 800}
        priority={priority}
        compact
        decorative
      />
      <div className="pcard__body">
        <div className="pcard__meta">
          <span className="tag tag--kind">{projectKind(project)}</span>
          <span className="tag">{project.category}</span>
        </div>
        <Tag className="pcard__title">
          <A href={`/projects/${project.id}/`} className="stretch" data-ev="project_explore" data-ev-project={project.id} data-ev-action="case-study" data-ev-location={location}>
            {project.name}
          </A>
          <span className="card__go" aria-hidden="true">
            <ArrowUpRight size={16} />
          </span>
        </Tag>
        <p className="pcard__copy">{project.summary}</p>
        <p className="pcard__tech">{project.technologies.slice(0, 4).join(", ")}</p>
      </div>
    </article>
  );
}
