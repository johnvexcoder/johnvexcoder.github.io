import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import "@/styles/scene.css";
import "@/styles/pages.css";
import "@/styles/services.css";
import ClosingCta from "@/components/shell/ClosingCta";
import A from "@/components/ui/A";
import Crumbs from "@/components/ui/Crumbs";
import Head from "@/components/ui/Head";
import JsonLd from "@/components/ui/JsonLd";
import ServiceIcon from "@/components/ui/ServiceIcon";
import ServiceScene from "@/components/services/Scenes";
import { projectById, projectKind, services, servicesOverview, websiteCare } from "@/lib/content";
import { absoluteUrl, contactHref } from "@/lib/site";
import { breadcrumbSchema, graph, pageMetadata, refs, webPageSchema } from "@/lib/seo";

const { title, description } = servicesOverview;
const trail = [
  { name: "Home", path: "/" },
  { name: "Services", path: "/services/" },
];

export const metadata: Metadata = pageMetadata({ title, description, path: "/services/", card: "services" });

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        json={graph(
          { ...webPageSchema({ path: "/services/", name: title, description, type: "CollectionPage" }), author: refs.person },
          breadcrumbSchema(trail),
          { "@type": "ItemList", "@id": absoluteUrl("/services/#list"), itemListElement: services.map((s, n) => ({ "@type": "ListItem", position: n + 1, name: s.name, url: absoluteUrl(`/services/${s.id}/`) })) },
          { "@type": "FAQPage", "@id": absoluteUrl("/services/#faq"), mainEntity: servicesOverview.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
        )}
      />
      <header className="page-head">
        <div className="wrap page-split">
          <div className="page-split__copy">
            <Crumbs trail={trail} />
            <h1>{servicesOverview.pageHeadline}</h1>
            <p className="lede">Web development services for businesses in the Philippines and remote teams: new websites, redesigns, technical SEO, and the content, customer and operations systems behind them.</p>
            <div className="actions">
              <Link href={contactHref()} className="btn btn--primary" data-ev="service_inquiry_click" data-ev-service_id="overview" data-ev-location="services-hero">
                Start a project
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <a className="link" href="#all-services">
                Compare the nine services
              </a>
            </div>
          </div>
          <div className="page-split__art">
            <ServiceScene id="overview" />
          </div>
        </div>
      </header>

      <section className="section section--tight" id="start-here" aria-labelledby="start-here-title">
        <div className="wrap">
          <Head label="Start here" title="Which service fits your situation?" id="start-here-title" split>
            <p>{servicesOverview.startHere}</p>
          </Head>
          <ul className="svc-fit">
            {services.map((service) => (
              <li key={service.id} className="svc-fit__row">
                <p className="svc-fit__situation">{service.situation}</p>
                <p className="svc-fit__service">
                  <A href={`/services/${service.id}/`} data-ev="service_explore" data-ev-service_id={service.id} data-ev-location="services-fit">
                    <ServiceIcon id={service.id} size={18} />
                    {service.name}
                  </A>
                </p>
                <p className="svc-fit__proof">
                  <span className="svc-fit__label">Shown in</span>
                  {service.projectIds.length > 0 ? (
                    service.projectIds.map((id, n) => {
                      const project = projectById(id)!;
                      return (
                        <span key={id}>
                          {n > 0 && ", "}
                          <A href={`/projects/${id}/`} data-ev="project_explore" data-ev-project={id} data-ev-action="case-study" data-ev-location="services-fit">
                            {project.name}
                          </A>{" "}
                          <span className="svc-fit__kind">({projectKind(project).toLowerCase()})</span>
                        </span>
                      );
                    })
                  ) : (
                    <span>this portfolio, which publishes its own checks</span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--tight" id="all-services" aria-labelledby="all-services-title">
        <div className="wrap">
          <Head label="All services" title="Nine services, each with its own scope." id="all-services-title" split>
            <p>{servicesOverview.scopeNote}</p>
          </Head>
          <ul className="svc-grid">
            {services.map((service) => (
              <li key={service.id} className="svc-card card card--link" data-reveal>
                <div className="svc-card__top">
                  <ServiceIcon id={service.id} size={26} />
                  <span className="card__go" aria-hidden="true">
                    <ArrowUpRight size={16} />
                  </span>
                </div>
                <h2>
                  <A href={`/services/${service.id}/`} className="stretch" data-ev="service_explore" data-ev-service_id={service.id} data-ev-location="services-grid">
                    {service.name}
                  </A>
                </h2>
                <p>{service.summary}</p>
                <ul>
                  {service.scope.slice(0, 3).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="care-title">
        <div className="wrap">
          <div className="care card" data-reveal>
            <div className="care__copy">
              <h2 id="care-title">{websiteCare.name}</h2>
              <p>{websiteCare.copy}</p>
              <Link href={contactHref("website-care")} className="btn btn--ghost" data-ev="service_inquiry_click" data-ev-service_id="website-care" data-ev-location="services-care">
                Ask about website care
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <div className="care__note">
              <h3>What it covers, and what it does not</h3>
              <p>{websiteCare.boundary}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="services-faq-title">
        <div className="wrap svc-faq">
          <header>
            <h2 id="services-faq-title">Common questions</h2>
            <p>{servicesOverview.intro}</p>
          </header>
          <div className="faq">
            {servicesOverview.faq.map((item) => (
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

      <ClosingCta text="Tell me which of these is closest to what you need. If you are not sure, describe the problem and I will suggest where to start." location="services" />
    </>
  );
}
