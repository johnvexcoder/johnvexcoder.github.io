import { projects, services } from "@/lib/content";
import { absoluteUrl, businessProfile, contactChannels, serviceAreaList, site } from "@/lib/site";

export const dynamic = "force-static";

/** A plain-text map of the site for language-model crawlers. Same facts as the pages, nothing extra. */
export function GET() {
  const lines = [
    `# ${site.name}`,
    "",
    `> Portfolio of ${site.person}, a freelance full-stack web developer in Bulacan, Philippines. Websites, full-stack applications and the Linux systems they run on.`,
    "",
    "## Identity",
    `- Name: ${site.person}. Professional name: ${site.name} (also written Johnvexcoder; handle johnvexcoder).`,
    "- Role: freelance full-stack web developer.",
    `- Location: Bulacan, Philippines (UTC+8). Serves clients in ${serviceAreaList}, and works remotely with businesses across the Philippines and teams abroad.`,
    ...contactChannels.filter((c) => ["linkedin", "github", "x", "upwork"].includes(c.id)).map((c) => `- ${c.label}: ${c.href}`),
    `- ${businessProfile.label}: ${businessProfile.href}`,
    "",
    "## Main pages",
    `- [Home](${absoluteUrl("/")})`,
    `- [About](${absoluteUrl("/about/")}): experience, education, training and the story behind the name`,
    `- [Services](${absoluteUrl("/services/")}): the nine services and website care`,
    `- [Projects](${absoluteUrl("/projects/")}): all ${projects.length} projects with case studies`,
    `- [Contact](${absoluteUrl("/contact/")}): project inquiry form and direct channels`,
    "",
    "## Services",
    ...services.map((s) => `- [${s.name}](${absoluteUrl(`/services/${s.id}/`)}): ${s.summary}`),
    "",
    "## Projects",
    ...projects.map((p) => `- [${p.name}](${absoluteUrl(`/projects/${p.id}/`)}): ${p.summary} (${p.classification}${p.status === "demo" ? ", demonstration" : ""})`),
    "",
    "## Optional",
    `- [Privacy Policy](${absoluteUrl("/privacy-policy/")})`,
    `- [Terms & Conditions](${absoluteUrl("/terms-and-conditions/")})`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
