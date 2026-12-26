import { projects, services } from "./content";

/** Every canonical, indexable HTML route. The sitemap, analytics and export checks all read this. */
export const canonicalRoutes: string[] = [
  "/",
  "/about/",
  "/services/",
  ...services.map((s) => `/services/${s.id}/`),
  "/projects/",
  ...projects.map((p) => `/projects/${p.id}/`),
  "/contact/",
  "/privacy-policy/",
  "/terms-and-conditions/",
];

/** Old public URL → new canonical URL. Static redirect documents are generated from this map. */
export const legacyRedirects: Record<string, string> = {
  "/work/": "/projects/",
  // An address from the first version of the site that still has links pointing at it.
  "/projects/starbucks-login/": "/projects/starbucks-portal/",
  // The old bundled copy of Smart Expense. The live demo now runs on its own site, linked from the case study.
  "/demos/smart-expense/": "/projects/smart-expense/",
  ...Object.fromEntries(projects.map((p) => [`/work/${p.id}/`, `/projects/${p.id}/`])),
};
