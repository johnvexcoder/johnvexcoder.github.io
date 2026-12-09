import { ArrowUpRight } from "lucide-react";
import A from "@/components/ui/A";
import Head from "@/components/ui/Head";
import ProjectCard from "@/components/projects/ProjectCard";
import { featuredProjects, projects } from "@/lib/content";

/** Ten featured projects. Two take a wide slot so the grid has a rhythm instead of identical tiles. */
export default function Featured() {
  return (
    <section className="section section--raised" aria-labelledby="featured-title">
      <div className="wrap">
        <Head label="Featured projects" title="Built, shipped and documented." id="featured-title" split>
          <p>
            Client work, personal products and labelled concept builds. Full-page screenshots travel on their own; projects without a public screenshot show a conceptual diagram instead.
          </p>
        </Head>
        <div className="pgrid pgrid--featured">
          {featuredProjects.map((project, index) => (
            <ProjectCard key={project.id} project={project} wide={index === 0 || index === 6} location="home-featured" />
          ))}
        </div>
        <p className="pgrid__more">
          <A href="/projects/" className="btn btn--ghost">
            All {projects.length} projects
            <ArrowUpRight size={17} aria-hidden="true" />
          </A>
        </p>
      </div>
    </section>
  );
}
