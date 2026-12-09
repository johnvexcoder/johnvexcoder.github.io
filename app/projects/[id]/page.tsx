import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, BookOpen, GitBranch, Tag } from "lucide-react";
import "@/styles/scene.css";
import "@/styles/projects.css";
import "@/styles/pages.css";
import ClosingCta from "@/components/shell/ClosingCta";
import A from "@/components/ui/A";
import Crumbs from "@/components/ui/Crumbs";
import JsonLd from "@/components/ui/JsonLd";
import ProjectCard from "@/components/projects/ProjectCard";
import Shot from "@/components/projects/Shot";
import Viewer from "@/components/projects/Viewer";
import { diagramCaption, hasDiagram } from "@/components/projects/Diagram";
import { largest, media, projectById, projectKind, projects, serviceById, statusLabel, type Project } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbSchema, cardUrl, graph, pageMetadata, refs, webPageSchema } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((project) => ({ id: project.id }));

type Params = { params: Promise<{ id: string }> };
const pageTitle = (project: Project) => `${project.name} — Case Study | J0hnvexcoder`;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = projectById((await params).id);
  if (!project) return {};
  return pageMetadata({ title: pageTitle(project), description: project.metaDescription, path: `/projects/${project.id}/`, card: `project-${project.id}`, type: "article" });
}

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

export default async function CaseStudyPage({ params }: Params) {
  const project = projectById((await params).id);
  if (!project) notFound();
  const study = project.caseStudy;
  const path = `/projects/${project.id}/`;
  const trail = [
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects/" },
    { name: project.name, path },
  ];
  const kind = projectKind(project);
  const main = project.shots[0];
  const mainMedia = main ? media(main.media) : null;
  const gallery = project.shots.slice(1);
  const related = project.related.map((id) => projectById(id)!).slice(0, 3);
  const linkedServices = project.serviceIds.map((id) => serviceById(id)!);
  const demoLabel = project.links.demoKind === "local" ? "Open the browser demo" : project.classification === "Client work" && !/\/\/demo-/.test(project.links.demo ?? "") ? "Visit the live site" : "Open the live demo";
  const work = {
    "@type": project.openSource && project.links.repository ? "SoftwareSourceCode" : "CreativeWork",
    "@id": absoluteUrl(`${path}#work`),
    name: project.name,
    description: project.metaDescription,
    url: absoluteUrl(path),
    image: cardUrl(`project-${project.id}`),
    author: refs.person,
    creator: refs.person,
    keywords: project.technologies.join(", "),
    genre: project.type,
    ...(project.openSource && project.links.repository ? { codeRepository: project.links.repository, programmingLanguage: project.technologies[0] } : {}),
    ...(project.links.demo && project.links.demoKind === "live" ? { workExample: { "@type": "WebSite", url: project.links.demo } } : {}),
  };

  return (
    <article>
      <JsonLd json={graph({ ...webPageSchema({ path, name: pageTitle(project), description: project.metaDescription }), mainEntity: { "@id": work["@id"] } }, breadcrumbSchema(trail), work)} />
      <header className="page-head page-head--study">
        <div className="wrap study-hero">
          <div className="study-hero__copy">
            <Crumbs trail={trail} />
            <ul className="tags">
              <li className="tag tag--kind">{kind}</li>
              <li className="tag">{project.category}</li>
              <li className="tag">{statusLabel(project.status)}</li>
            </ul>
            <h1>{project.name}</h1>
            {project.subtitle && <p className="study-hero__sub">{project.subtitle}</p>}
            <p className="lede">{project.summary}</p>
            {(project.links.demo || project.links.repository || project.links.documentation || project.links.releases) && (
              <div className="actions">
                {project.links.demo && (
                  <a className="btn btn--primary" href={project.links.demo} {...external} data-ev="project_demo" data-ev-project={project.id} data-ev-action="demo" data-ev-location="case-study">
                    {demoLabel}
                    <ArrowUpRight size={17} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                {project.links.repository && (
                  <a className={project.links.demo ? "btn btn--ghost" : "btn btn--primary"} href={project.links.repository} {...external} data-ev="project_reference" data-ev-project={project.id} data-ev-action="repository" data-ev-location="case-study">
                    <GitBranch size={17} aria-hidden="true" />
                    Source on GitHub
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                {project.links.documentation && (
                  <a className="link" href={project.links.documentation} {...external} data-ev="project_reference" data-ev-project={project.id} data-ev-action="documentation" data-ev-location="case-study">
                    <BookOpen size={16} aria-hidden="true" />
                    Documentation
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                {project.links.releases && (
                  <a className="link" href={project.links.releases} {...external} data-ev="project_reference" data-ev-project={project.id} data-ev-action="releases" data-ev-location="case-study">
                    <Tag size={16} aria-hidden="true" />
                    Releases
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
            )}
            {project.disclaimer && <p className="study-note">{project.disclaimer}</p>}
          </div>
          <figure className="study-hero__figure card">
            <Shot project={project} sizes="(max-width: 940px) 92vw, 620px" maxWidth={1366} priority natural />
            <figcaption>
              {main ? (
                <>
                  <span>{mainMedia!.kind === "fullpage" ? "Full-page capture. It travels from top to bottom on its own." : (project.previewLabel ?? "Screenshot of the project.")}</span>
                  <Viewer
                    src={largest(main.media).src}
                    width={mainMedia!.width!}
                    height={mainMedia!.height!}
                    alt={main.alt}
                    label={mainMedia!.kind === "fullpage" ? "View the full page" : "View full size"}
                    title={`${project.name} — ${mainMedia!.kind === "fullpage" ? "full page" : "screenshot"}`}
                  />
                </>
              ) : hasDiagram(project.id) ? (
                <span>Conceptual diagram, not live data. {project.imageWithheld ? "No screenshot is published for this project. " : ""}{diagramCaption(project.id)}</span>
              ) : null}
            </figcaption>
          </figure>
        </div>
      </header>

      <div className="wrap study">
        <div className="study__main">
          <section aria-labelledby="study-overview" data-reveal>
            <h2 id="study-overview">Overview</h2>
            <p>{study.overview}</p>
          </section>
          <section aria-labelledby="study-problem" data-reveal>
            <p className="study__kicker">The problem</p>
            <h2 id="study-problem">{study.problemHeading}</h2>
            <p>{study.problem}</p>
          </section>
          <section aria-labelledby="study-approach" data-reveal>
            <p className="study__kicker">The approach</p>
            <h2 id="study-approach">{study.decisionHeading}</h2>
            <p>{study.approach}</p>
            <p>{study.decisions}</p>
          </section>
          <section aria-labelledby="study-features" data-reveal>
            <h2 id="study-features">What it does</h2>
            <ul className="checks">
              {study.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="study-result" data-reveal>
            <h2 id="study-result">Result</h2>
            <p>{study.result}</p>
            {study.demonstrates && <p>{study.demonstrates}</p>}
          </section>
          <section aria-labelledby="study-limits" className="study__limits" data-reveal>
            <h2 id="study-limits">Limits and trade-offs</h2>
            <p>{study.tradeoff}</p>
            <p className="muted">{study.status}</p>
          </section>
        </div>

        <aside className="study__side" aria-label="Project details">
          <dl className="card">
            <div>
              <dt>Kind of work</dt>
              <dd>{kind}</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>{project.type}</dd>
            </div>
            {project.industry && (
              <div>
                <dt>Subject</dt>
                <dd>{project.industry}</dd>
              </div>
            )}
            <div>
              <dt>Status</dt>
              <dd>{statusLabel(project.status)}</dd>
            </div>
            {project.facts.length > 0 && (
              <div>
                <dt>Key facts</dt>
                <dd>
                  <ul>
                    {project.facts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
            <div>
              <dt>Built with</dt>
              <dd>
                <ul className="tags">
                  {project.technologies.map((name) => (
                    <li key={name} className="tag">
                      {name}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            {linkedServices.length > 0 && (
              <div>
                <dt>Related services</dt>
                <dd>
                  <ul className="study__services">
                    {linkedServices.map((service) => (
                      <li key={service.id}>
                        <A href={`/services/${service.id}/`}>{service.name}</A>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </aside>
      </div>

      {gallery.length > 0 && (
        <section className="section section--tight" aria-labelledby="study-gallery">
          <div className="wrap">
            <h2 id="study-gallery" className="study__heading">
              More screens
            </h2>
            <div className="study-gallery">
              {gallery.map((shot, index) => (
                <figure key={shot.media} className="card" data-reveal>
                  <Shot project={project} index={index + 1} sizes="(max-width: 760px) 92vw, 372px" maxWidth={960} />
                  <figcaption>
                    <span>{shot.caption ?? shot.alt}</span>
                    <Viewer src={largest(shot.media).src} width={media(shot.media).width!} height={media(shot.media).height!} alt={shot.alt} label="View full size" title={`${project.name} — screenshot ${index + 2}`} />
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section section--raised" aria-labelledby="study-related">
          <div className="wrap">
            <h2 id="study-related" className="study__heading">
              Related projects
            </h2>
            <div className="pgrid">
              {related.map((item) => (
                <ProjectCard key={item.id} project={item} location="case-study-related" />
              ))}
            </div>
          </div>
        </section>
      )}

      <ClosingCta title="Need something like this built?" text={`Tell me about it. The contact form opens with ${serviceById(project.primaryService)?.name ?? "the matching service"} already selected.`} serviceId={project.primaryService} location="case-study" />
    </article>
  );
}
