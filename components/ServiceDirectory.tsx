import "@/app/services-overview.css";
import Link from "next/link";
import ArrowUpRight from "@/components/ArrowUpRight";
import { serviceIcon } from "@/lib/service-icons";
import { servicePages } from "@/lib/services";
import { projects } from "@/lib/content";
import ServiceInquiryLink from "./ServiceInquiryLink";

const projectNames = new Map(projects.map((p) => [p.id, p.name]));

// Presentation grouping only: routes, titles and copy stay in content/services.json.
const serviceFamilies = [
  {
    id: "websites",
    label: "Websites & search visibility",
    title: "A website people can find, understand and act on.",
    copy: "New builds, redesigns of existing sites, personal portfolios and the technical SEO work that decides how pages are crawled, indexed and loaded.",
    ids: [
      "business-websites",
      "website-redesign",
      "portfolio-websites",
      "technical-seo",
    ],
  },
  {
    id: "systems",
    label: "Business systems & applications",
    title: "Software shaped around how your team already works.",
    copy: "Content management, customer records, internal dashboards, bookings and custom full-stack applications: interfaces, APIs, databases and access rules defined together.",
    ids: [
      "cms-solutions",
      "crm-development",
      "admin-dashboard-development",
      "booking-systems",
      "custom-solutions",
    ],
  },
];

export const serviceFamilyIds = serviceFamilies.flatMap((f) => f.ids);

/**
 * Grouped, crawlable index of every service page.
 * `compact` (homepage) drops the scope list, evidence and family copy.
 */
export default function ServiceDirectory({
  compact = false,
  headingLevel = 3,
}: {
  compact?: boolean;
  headingLevel?: 3 | 4;
}) {
  const FamilyHeading = `h${headingLevel}` as "h3" | "h4";
  const TileHeading = `h${headingLevel + 1}` as "h4" | "h5";
  let index = 0;
  return (
    <div
      className={`service-directory${compact ? " service-directory-compact" : ""}`}
    >
      {serviceFamilies.map((family, familyIndex) => (
        <section
          key={family.id}
          className="service-family"
          aria-labelledby={`family-${family.id}${compact ? "-home" : ""}`}
        >
          <header className="service-family-head">
            <p className="service-family-eyebrow">
              {String(familyIndex + 1).padStart(2, "0")} / {family.label}
            </p>
            <FamilyHeading id={`family-${family.id}${compact ? "-home" : ""}`}>
              {family.title}
            </FamilyHeading>
            {!compact && <p>{family.copy}</p>}
            {!compact && (
              <ServiceInquiryLink
                label="Discuss Your Project"
                className="text-link service-family-cta"
                location="services"
              />
            )}
          </header>
          <ol className="service-index" role="list">
            {family.ids.map((id) => {
              const page = servicePages.find((p) => p.id === id);
              if (!page) throw new Error(`Unknown service in family: ${id}`);
              const Icon = serviceIcon(page.id);
              const number = String(++index).padStart(2, "0");
              const evidence = page.selectedProjects
                .map((projectId) => projectNames.get(projectId))
                .filter(Boolean);
              return (
                <li key={page.id} className="service-tile">
                  <div className="service-tile-meta" aria-hidden="true">
                    <span>{number}</span>
                    <Icon size={20} strokeWidth={1.5} />
                  </div>
                  <TileHeading>
                    <Link className="service-tile-link" href={page.route}>
                      {page.name}
                    </Link>
                  </TileHeading>
                  <p className="service-tile-summary">{page.summary}</p>
                  {!compact && (
                    <ul className="service-tile-scope">
                      {page.scope.slice(0, 3).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                  <div className="service-tile-foot">
                    {!compact && evidence.length > 0 && (
                      <p>
                        <span>Related work</span> {evidence.join(" · ")}
                      </p>
                    )}
                    <span className="service-tile-more" aria-hidden="true">
                      View service <ArrowUpRight size={15} />
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
