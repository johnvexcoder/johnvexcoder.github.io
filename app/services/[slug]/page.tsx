import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import "@/styles/scene.css";
import "@/styles/projects.css";
import "@/styles/pages.css";
import "@/styles/services.css";
import ClosingCta from "@/components/shell/ClosingCta";
import A from "@/components/ui/A";
import Crumbs from "@/components/ui/Crumbs";
import Head from "@/components/ui/Head";
import JsonLd from "@/components/ui/JsonLd";
import ServiceIcon from "@/components/ui/ServiceIcon";
import ProjectCard from "@/components/projects/ProjectCard";
import ServiceScene from "@/components/services/Scenes";
import { projectById, projectKind, projectsForService, serviceById, services } from "@/lib/content";
import { absoluteUrl, contactHref, serviceAreas } from "@/lib/site";
import { breadcrumbSchema, cardUrl, graph, pageMetadata, refs, webPageSchema } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => services.map((service) => ({ slug: service.id }));

type Params = { params: Promise<{ slug: string }> };

/** The closing line of each page speaks to that service; the button opens Contact with it selected. */
const closing: Record<string, { title: string; text: string }> = {
  "business-websites": { title: "Let's plan your business website.", text: "Tell me about the business, who the site is for and what a visitor should be able to do." },
  "website-redesign": { title: "Let's look at the site you have.", text: "Send the address and what is not working. I will review what should be kept before anything changes." },
  "technical-seo": { title: "Let's find what is holding the site back.", text: "Send the address and what you have noticed. Findings come first, then the fixes worth making." },
  "cms-solutions": { title: "Let's map your publishing workflow.", text: "Tell me what gets published, who writes it and who approves it." },
  "crm-development": { title: "Let's map how you track customers.", text: "Tell me how leads arrive, who follows up and what your team needs to remember." },
  "admin-dashboard-development": { title: "Let's work out what your team needs to see.", text: "Tell me which records and decisions the tool should support." },
  "portfolio-websites": { title: "Let's give your work its context.", text: "Tell me about your field, the work you want to show and who needs to see it." },
  "booking-systems": { title: "Let's define how a booking is confirmed.", text: "Tell me what can be booked, who confirms it and what happens when plans change." },
  "custom-solutions": { title: "Let's scope the application.", text: "Describe the workflow, the people who use it and the systems it has to work with." },
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const service = serviceById((await params).slug);
  if (!service) return {};
  return pageMetadata({ title: service.title, description: service.description, path: `/services/${service.id}/`, card: `service-${service.id}` });
}

export default async function ServicePage({ params }: Params) {
  const service = serviceById((await params).slug);
  if (!service) notFound();
  const path = `/services/${service.id}/`;
  const trail = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services/" },
    { name: service.name, path },
  ];
  const work = service.projectIds.map((id) => projectById(id)!);
  /** Other case studies tagged with this service, so every related project is reachable from its service page. */
  const moreWork = projectsForService(service.id).filter((project) => !service.projectIds.includes(project.id));
  const others = services.filter((item) => item.id !== service.id);
  const end = closing[service.id];

  return (
    <>
      <JsonLd
        json={graph(
          { ...webPageSchema({ path, name: service.title, description: service.description }), mainEntity: { "@id": absoluteUrl(`${path}#service`) }, hasPart: { "@id": absoluteUrl(`${path}#faq`) } },
          breadcrumbSchema(trail),
          {
            "@type": "Service",
            "@id": absoluteUrl(`${path}#service`),
            name: service.name,
            serviceType: service.name,
            description: service.description,
            url: absoluteUrl(path),
            image: cardUrl(`service-${service.id}`),
            provider: refs.person,
            areaServed: [...serviceAreas.map((a) => ({ "@type": "AdministrativeArea", name: a.full })), { "@type": "Country", name: "Philippines" }],
          },
          { "@type": "FAQPage", "@id": absoluteUrl(`${path}#faq`), mainEntity: service.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
        )}
      />
      <header className="page-head">
        <div className="wrap page-split">
          <div className="page-split__copy">
            <Crumbs trail={trail} />
            <h1>{service.name}</h1>
            <p className="lede">{service.summary}</p>
            <p className="page-head__by">
              A service by <Link href="/about/">John Angelo De Joya (J0hnvexcoder)</Link>, freelance full-stack web developer in Bulacan, Philippines, working with local businesses and remote teams.
            </p>
            <div className="actions">
              <Link href={contactHref(service.id)} className="btn btn--primary" data-ev="service_inquiry_click" data-ev-service_id={service.id} data-ev-location="service-hero">
                Start a project
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <a className="link" href="#process">
                See how the work runs
              </a>
            </div>
          </div>
          <div className="page-split__art">
            <ServiceScene id={service.id} />
          </div>
        </div>
      </header>

      <section className="section section--tight" aria-label="Overview">
        <div className="wrap svc-three" data-reveal>
          <div>
            <h2>Who it is for</h2>
            <p>{service.heroDetail}</p>
          </div>
          <div>
            <h2>The situation</h2>
            <p>{service.problem}</p>
          </div>
          <div>
            <h2>What I do</h2>
            <p>{service.solution}</p>
          </div>
        </div>
      </section>

      <section className="section section--raised" aria-labelledby="scope-title">
        <div className="wrap">
          <Head label="Capabilities" title="What the work can include" id="scope-title" />
          <div className="svc-scope">
            <ul className="checks" data-reveal>
              {service.scope.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className="svc-aside card" data-reveal>
              <div>
                <h3>What you receive</h3>
                <ul>
                  {service.process.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>How it is built</h3>
                <ul className="tags">
                  {service.process.tech.map((item) => (
                    <li key={item} className="tag">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="process" aria-labelledby="process-title">
        <div className="wrap">
          <Head label="Process" title={service.process.heading} id="process-title" split>
            <p>{service.process.intro}</p>
          </Head>
          <ol className="steps">
            {service.process.steps.map((step) => (
              <li key={step.title} data-reveal>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </li>
            ))}
          </ol>
          <div className="svc-start" data-reveal>
            <div>
              <h3>How we start</h3>
              <p>{service.approach}</p>
            </div>
            <dl>
              <div>
                <dt>What I need from you</dt>
                <dd>{service.process.inputs}</dd>
              </div>
              <div>
                <dt>Worth deciding early</dt>
                <dd>{service.process.considerations}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section section--raised" aria-labelledby="work-title">
        <div className="wrap">
          <Head label="Related work" title={work.length ? "Projects that show this kind of work" : "The example is the site you are on"} id="work-title" />
          <p className="svc-evidence">{service.evidence}</p>
          {service.portfolioEvidence && <p className="svc-evidence">{service.portfolioEvidence}</p>}
          {work.length > 0 ? (
            <div className="pgrid">
              {work.map((project) => (
                <ProjectCard key={project.id} project={project} location="service-related" />
              ))}
            </div>
          ) : (
            <A href="/projects/" className="link">
              Browse all projects
              <ArrowUpRight size={16} aria-hidden="true" />
            </A>
          )}
          {moreWork.length > 0 && (
            <div className="svc-more-work">
              <h3>More projects in this area</h3>
              <ul>
                {moreWork.map((project) => (
                  <li key={project.id}>
                    <A href={`/projects/${project.id}/`} data-ev="project_explore" data-ev-project={project.id} data-ev-action="case-study" data-ev-location="service-more">
                      {project.name}
                    </A>
                    <span>{projectKind(project)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className="wrap svc-faq">
          <header>
            <h2 id="faq-title">Questions about this service</h2>
            <p>Not answered here? Ask in the contact form and I will reply by email.</p>
          </header>
          <div className="faq">
            {service.faq.map((item) => (
              <details key={item.q} data-disclose>
                <summary>{item.q}</summary>
                <div>
                  <p>{item.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="more-title">
        <div className="wrap">
          <h2 id="more-title" className="study__heading">
            Other services
          </h2>
          {service.contextLinks.length > 0 && (
            <ul className="svc-context">
              {service.contextLinks.map((link) => (
                <li key={link.href}>
                  <A href={link.href} className="link">
                    {link.label}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </A>
                </li>
              ))}
            </ul>
          )}
          <ul className="svc-more">
            {others.map((item) => (
              <li key={item.id}>
                <A href={`/services/${item.id}/`} data-ev="service_explore" data-ev-service_id={item.id} data-ev-location="service-related">
                  <ServiceIcon id={item.id} size={20} />
                  {item.name}
                </A>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ClosingCta title={end.title} text={`${end.text} The contact form opens with ${service.name} already selected.`} serviceId={service.id} location="service-closing" />
    </>
  );
}
