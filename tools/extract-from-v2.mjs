// One-off provenance tool: normalizes factual records and master assets from the
// previous portfolio (read-only) into this project's content model.
// Usage: node tools/extract-from-v2.mjs /path/to/My-Portfolio-v2
// It is not part of the build. Re-running overwrites content/*.json — hand edits
// made after extraction live in those files, so re-run only deliberately.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
import { join, dirname, extname } from "node:path";

const SRC = process.argv[2];
if (!SRC || !existsSync(join(SRC, "content/projects.json"))) {
  console.error("Pass the previous portfolio directory."); process.exit(1);
}
const ROOT = join(import.meta.dirname, "..");
const read = (f) => JSON.parse(readFileSync(join(SRC, "content", f), "utf8"));
const write = (f, data) => writeFileSync(join(ROOT, "content", f), JSON.stringify(data, null, 2) + "\n");
const copied = [];
const copy = (from, to) => {
  const dest = join(ROOT, to); mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(join(SRC, from), dest); copied.push({ from, to });
};
const P = "public/source/projects/";

// One canonical master per unique image. Tall captures are full-page screenshots.
const media = {
  "atlas-enterprise": { shots: ["atlas-enterprise/atlas-enterprise-capture.webp", "atlas-enterprise/atlas-company-selection.webp", "atlas-enterprise/atlas-customers.webp", "atlas-enterprise/atlas-operations.webp"] },
  "homelab-os": { logo: "nexora-icon.webp" },
  "homelab-agent": { logo: "nexora-icon.webp" },
  compressme: { shots: ["compressme/compressme-screenshot.png"], logo: "compressme/compressme-icon.png" },
  "jenica-portfolio": { shots: ["jenica-portfolio/jenica-portfolio-scroll.webp"], logo: "jenica-portfolio/favicon.svg" },
  movieflix: { shots: ["movieflix/movieflix-ss.png"], logo: "movieflix/logo.svg" },
  "donut-house": { shots: ["donut-house/donut-house.png"] },
  "jaron-portfolio": { shots: ["jaron-portfolio/jaron-portfolio-scroll.webp"], logo: "jaron-portfolio/favicon.svg" },
  "your-coffee": { shots: ["your-coffee/your-coffee.png"] },
  "starbucks-portal": { shots: ["starbucks-portal/startbucks-portal-screenshot.png"] },
  "smart-expense": { shots: ["smart-expenses/smart-expenses.png"], logo: "smart-expenses/smart-expense-icon.png" },
  monthsary: { shots: ["monthsary/monthsary-scroll.webp"], logo: "monthsary/monthsary-icon.webp" },
  "johnvex-winops": { shots: ["winops/winops-preview.webp"], logo: "winops/winops-icon.webp" },
  jnglo: { shots: ["jnglo/capture.png"] },
  arkosenyo: { shots: ["arkosenyo/capture.png"] },
  taitechmarine: { shots: ["taitechmarine/capture.png"] },
  shoesonthego: { shots: ["shoesonthego/capture.png"] },
  archeon: { shots: ["archeon/capture.png"] },
  bedrock: { shots: ["bedrock/Bedrock Events — Celebrations, Beautifully Brought to Life_ - demo-bedrock.vercel.app.png"] },
  aurvel: { shots: ["Aurvel/Time, Refined. - AURVÉL - demo-aurvel.vercel.app.png"] },
  "rajt-marine-services": { shots: ["RAJ & T Marine Services/RAJ & T Marine Services — Unofficial Redesign Concept_ - demo-rajt-marine-services.vercel.app.png"] },
  aurevia: { shots: ["aurevia/Aurevia Journeys — Go far. Feel closer. - aurevia-xi-ten.vercel.app.png"] },
  voyara: { shots: ["voyara/Voyara Operations — Workspace - voyara-ruddy.vercel.app.png"] },
  aurelia: { shots: ["aurelia/Aurelia Grand — Stay Beautifully - aurelia-five-teal.vercel.app.png"] },
};

const projects = read("projects.json");
const cases = Object.fromEntries(read("case-studies.json").map((c) => [c.id, c]));
const sourceMap = { projects: {}, services: {}, assets: copied, routes: {} };

const outProjects = projects.map((p, order) => {
  const c = cases[p.id]; const m = media[p.id] || {};
  const gallery = c.gallery || [];
  const shots = (m.shots || []).map((file, i) => {
    const key = i === 0 ? p.id : `${p.id}-${i + 1}`;
    const to = `assets/masters/projects/${key}${extname(file)}`;
    copy(P + file, to);
    const g = i > 0 ? gallery[i - 1] : null;
    return { media: `projects/${key}`, alt: g?.alt || p.imageAlt || c.alt, ...(g?.caption ? { caption: g.caption } : {}) };
  });
  let logo = null;
  if (m.logo) {
    const key = p.id.startsWith("homelab-") ? "nexora" : p.id;
    const to = `assets/masters/logos/${key}${extname(m.logo)}`;
    copy(P + m.logo, to); logo = `logos/${key}`;
  }
  sourceMap.projects[p.id] = { projects: `content/projects.json#${p.id}`, caseStudy: `content/case-studies.json#${p.id}` };
  sourceMap.routes[`/work/${p.id}/`] = `/projects/${p.id}/`;
  const demoLocal = p.demo?.startsWith("/");
  return {
    id: p.id, order, name: p.name,
    classification: p.classification, category: p.category, status: p.status,
    type: c.type, subtitle: c.subtitle, industry: p.industry || null,
    featured: p.featured, openSource: p.openSource,
    summary: p.shortDescription, description: p.description, metaDescription: c.meta,
    facts: p.facts, technologies: p.technologies,
    disclaimer: p.disclaimer || null, previewLabel: p.previewLabel || p.visualLabel || null,
    imageWithheld: !!p.imageWithheld,
    links: {
      demo: p.id === "movieflix" ? null : p.demo, demoKind: demoLocal ? "local" : p.demo ? "live" : null,
      repository: p.github, documentation: p.docs, releases: p.release,
    },
    shots, logo,
    caseStudy: {
      overview: c.overview, problemHeading: c.problemHeading, problem: c.problem,
      problemSolution: p.problemSolution,
      decisionHeading: c.decisionHeading, approach: c.approach, decisions: c.decisions,
      features: c.features, result: c.result, tradeoff: c.tradeoff,
      status: c.status, demonstrates: c.demonstrates,
    },
    serviceIds: p.serviceIds, primaryService: c.service, related: c.related,
  };
});
write("projects.json", outProjects);
sourceMap.routes["/work/"] = "/projects/";

const svc = read("services.json");
const fixRoute = (s) => (s === "/#contact" ? "/contact/" : s);
write("services.json", {
  overview: {
    title: svc.main.title, description: svc.main.description, heading: svc.main.h1,
    headline: svc.main.headline, intro: svc.main.intro, scopeNote: svc.main.scopeNote,
    faq: svc.main.faq.map(([q, a]) => ({ q, a })),
  },
  care: { name: svc.care.name, copy: svc.care.copy, boundary: svc.care.boundary },
  services: svc.pages.map((s) => {
    sourceMap.services[s.id] = `content/services.json#pages.${s.id}`;
    sourceMap.routes[s.route] = s.route;
    return {
      id: s.id, name: s.name, title: s.title, description: s.description,
      summary: s.summary, heroDetail: s.heroDetail,
      problem: s.problem, solution: s.solution, scope: s.scope, approach: s.distinctSection,
      process: { heading: s.engineering.heading, intro: s.engineering.intro,
        steps: s.engineering.steps.map(([title, copy]) => ({ title, copy })),
        inputs: s.engineering.inputs, considerations: s.engineering.considerations,
        tech: s.engineering.tech, deliverables: s.engineering.deliverables },
      evidence: s.evidence, portfolioEvidence: s.portfolioEvidence || null,
      projectIds: s.selectedProjects,
      contextLinks: s.contextLinks.map((l) => ({ href: fixRoute(l.route), label: l.label })),
      faq: s.faq.map(([q, a]) => ({ q, a })),
    };
  }),
});

const profile = read("profile.json");
write("profile.json", {
  name: profile.name, alias: profile.alias, handle: "johnvexcoder", shortName: "John De Joya",
  email: profile.email, location: "Bulacan, Philippines", timezone: "UTC+8",
  experience: profile.experience.map((e) => ({ period: e.date, title: e.title, place: e.place, summary: e.copy, current: /PRESENT/i.test(e.date) })),
  capabilities: profile.capabilities.map(({ id, label, title, copy, tech }) => ({ id, label, title, copy, tech })),
  lab: profile.lab,
  learning: read("learning-history.json"),
  concepts: read("concepts.json").map(({ name, tagline, description, capabilities }) => ({ name, stage: tagline, description, capabilities })),
});
write("testimonials.json", read("testimonials.json").map((t, i) => {
  const key = t.avatar.split("/").pop();
  copy("public" + t.avatar, `assets/masters/avatars/${key}`);
  return { id: `review-${i + 1}`, name: t.name, company: t.company || null, rating: t.rating, quote: t.review, avatar: `avatars/${key.replace(".svg", "")}` };
}));

// Portraits, brand marks, public documents and icons (masters only).
copy("public/source/me/portrait.webp", "assets/masters/person/portrait.webp");
copy("public/source/me/john_aboutme.png", "assets/masters/person/desk.png");
copy("public/source/do/djing.jpg", "assets/masters/person/djing.jpg");
for (const f of ["google1c03abb64b8da92a.html", "John Angelo De Joya - Johnvexcoder.pdf"]) copy("public/" + f, "public/" + f);
// The site icons are not copied from v2 any more: tools/build-brand.mjs makes them from the current logo.
import { readdirSync } from "node:fs";
for (const f of readdirSync(join(SRC, "public/icons/skills"))) copy(`public/icons/skills/${f}`, `assets/icons/${f}`);
for (const f of ["Devicon.txt", "Lucide.txt", "OpenCode.txt", "Simple-Icons.txt"]) copy(`public/licenses/${f}`, `public/licenses/${f}`);
for (const d of ["starbucks-login", "smart-expense"]) {
  const walk = (rel) => { for (const e of readdirSync(join(SRC, rel), { withFileTypes: true })) e.isDirectory() ? walk(`${rel}/${e.name}`) : copy(`${rel}/${e.name}`, `${rel}/${e.name}`); };
  walk(`public/demos/${d}`);
}
write("source-map.json", sourceMap);
console.log(`projects ${outProjects.length}, services ${svc.pages.length}, assets ${copied.length}`);
