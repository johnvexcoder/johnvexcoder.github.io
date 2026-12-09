import { ArrowUpRight } from "lucide-react";
import A from "@/components/ui/A";
import Head from "@/components/ui/Head";
import ServiceIcon from "@/components/ui/ServiceIcon";
import { services, servicesOverview } from "@/lib/content";

/** Short, plain descriptions for the index rows; each service page carries the full scope. */
const short: Record<string, string> = {
  "business-websites": "New websites built around your services, audience and content.",
  "website-redesign": "An existing site improved while useful content and URLs are kept.",
  "technical-seo": "Crawlability, metadata and loading issues diagnosed and fixed.",
  "cms-solutions": "Editing interfaces for text, media, catalogs and publishing.",
  "crm-development": "Contact records, leads, follow-ups and relationship history.",
  "admin-dashboard-development": "Administration screens and internal tools for your team's records.",
  "portfolio-websites": "Your experience, projects and achievements, with a clear way to reach you.",
  "booking-systems": "Availability, confirmation and administration for reservations.",
  "custom-solutions": "Full-stack applications built around agreed workflows.",
};

export default function ServicesIndex() {
  return (
    <section className="section" aria-labelledby="services-title">
      <div className="wrap">
        <Head label="Services" title={servicesOverview.headline} id="services-title" split>
          <p>Nine defined services, from a first business website to custom internal systems. Scope and collaboration are agreed directly with me.</p>
        </Head>
        <ul className="svc-index">
          {services.map((service) => (
            <li key={service.id} data-reveal>
              <A href={`/services/${service.id}/`} className="svc-index__row">
                <ServiceIcon id={service.id} size={22} />
                <span className="svc-index__name">{service.name}</span>
                <span className="svc-index__copy">{short[service.id]}</span>
                <span className="card__go" aria-hidden="true">
                  <ArrowUpRight size={16} />
                </span>
              </A>
            </li>
          ))}
        </ul>
        <p className="svc-index__all">
          <A href="/services/" className="link">
            Compare all services
            <ArrowUpRight size={16} aria-hidden="true" />
          </A>
        </p>
      </div>
    </section>
  );
}
