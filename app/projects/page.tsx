import type { Metadata } from "next";
import "@/styles/scene.css";
import "@/styles/projects.css";
import "@/styles/pages.css";
import ClosingCta from "@/components/shell/ClosingCta";
import Crumbs from "@/components/ui/Crumbs";
import JsonLd from "@/components/ui/JsonLd";
import Explorer from "@/components/projects/Explorer";
import ProjectCard from "@/components/projects/ProjectCard";
import { projectCategories, projectKind, projects } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbSchema, graph, pageMetadata, refs, webPageSchema } from "@/lib/seo";

const title = "Web Development Projects and Case Studies — J0hnvexcoder";
const description = `${projects.length} documented projects by John Angelo De Joya: client websites, full-stack applications, open-source tools and labelled concept builds, each with a case study.`;
const trail = [
  { name: "Home", path: "/" },
  { name: "Projects", path: "/projects/" },
];

export const metadata: Metadata = pageMetadata({ title, description, path: "/projects/", card: "projects" });

const kinds = ["Client work", "Open source", "Personal project", "Concept demo", "Unofficial concept"].filter((kind) => projects.some((p) => projectKind(p) === kind));
const clientCount = projects.filter((p) => p.classification === "Client work").length;
const openCount = projects.filter((p) => p.openSource).length;

export default function ProjectsPage() {
  const items = projects.map((project, index) => ({
    id: project.id,
    category: project.category,
    kind: projectKind(project),
    text: [project.name, project.summary, project.type, project.category, projectKind(project), project.industry ?? "", ...project.technologies].join(" ").toLowerCase(),
    card: <ProjectCard project={project} heading="h2" location="projects-directory" reveal={false} priority={index < 3} />,
  }));
  return (
    <>
      <JsonLd
        json={graph(
          { ...webPageSchema({ path: "/projects/", name: title, description, type: "CollectionPage" }), author: refs.person },
          breadcrumbSchema(trail),
          { "@type": "ItemList", "@id": absoluteUrl("/projects/#list"), itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: absoluteUrl(`/projects/${p.id}/`) })) },
        )}
      />
      <section className="page-head">
        <div className="wrap">
          <Crumbs trail={trail} />
          <h1>Projects</h1>
          <p className="lede">
            Every project here has a case study: what it is, the problem behind it, how it was built and what it does not claim. Client work, personal products and concept builds are labelled as what they are. They include Nexora Lab and Nexora Agent (self-hosted infrastructure), Atlas Enterprise, MovieFlix, and client portfolios for Jenica Salazar and Mark Jaron.
          </p>
          <ul className="page-head__facts">
            <li>
              <b>{projects.length}</b> projects
            </li>
            <li>
              <b>{clientCount}</b> client builds
            </li>
            <li>
              <b>{openCount}</b> open source
            </li>
          </ul>
        </div>
      </section>
      <section className="section--list" aria-label="All projects">
        <div className="wrap">
          <Explorer items={items} categories={projectCategories} kinds={kinds} />
        </div>
      </section>
      <ClosingCta title="Have a project like one of these?" text="Tell me what you need built. I reply by email." />
    </>
  );
}
