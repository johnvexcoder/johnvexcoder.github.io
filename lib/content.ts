import projectsJson from "@/content/projects.json";
import servicesJson from "@/content/services.json";
import profileJson from "@/content/profile.json";
import testimonialsJson from "@/content/testimonials.json";
import skillsJson from "@/content/skills.json";
import aboutJson from "@/content/about.json";
import mediaJson from "@/content/generated/media.json";

export type MediaVariant = { src: string; width?: number; height?: number; format: string; bytes?: number };
export type MediaEntry = { width?: number; height?: number; kind: "fullpage" | "image" | "vector"; variants: MediaVariant[] };
export type Shot = { media: string; alt: string; caption?: string };
export type Project = Omit<(typeof projectsJson)[number], "shots"> & { shots: Shot[] };
export type Service = (typeof servicesJson.services)[number];
export type Testimonial = (typeof testimonialsJson)[number];

const images = mediaJson.images as unknown as Record<string, MediaEntry>;
const iconFiles = mediaJson.icons as Record<string, string>;

export const projects = projectsJson as Project[];
export const services = servicesJson.services;
export const servicesOverview = servicesJson.overview;
export const websiteCare = servicesJson.care;
export const profile = profileJson;
export const testimonials = testimonialsJson;
export const about = aboutJson;
export const skillCategories = skillsJson.categories;
export const marqueeRows = skillsJson.marquee;

export const projectById = (id: string) => projects.find((p) => p.id === id);
export const serviceById = (id: string) => services.find((s) => s.id === id);
export const featuredProjects = projects.filter((p) => p.featured);
export const projectCategories = [...new Set(projects.map((p) => p.category))];
export const projectsForService = (id: string) => projects.filter((p) => p.serviceIds.includes(id));

export function media(key: string): MediaEntry {
  const entry = images[key];
  if (!entry) throw new Error(`Unknown media key: ${key}`);
  return entry;
}
/** srcset for one format; falls back to the first format available. */
export function srcSet(key: string, format = "webp") {
  const entry = media(key);
  const list = entry.variants.filter((v) => v.format === format);
  return (list.length ? list : entry.variants).map((v) => `${v.src} ${v.width}w`).join(", ");
}
export const largest = (key: string, format = "webp") => media(key).variants.filter((v) => v.format === format || v.format === "svg").at(-1)!;
export const smallest = (key: string, format = "webp") => media(key).variants.filter((v) => v.format === format || v.format === "svg")[0]!;

export const skillIcon = (name: string): string | null => {
  const id = (skillsJson.icons as Record<string, string>)[name];
  return id ? (iconFiles[id] ?? null) : null;
};

const statusLabels: Record<string, string> = { active: "Active", completed: "Completed", experimental: "Experimental", demo: "Demonstration" };
export const statusLabel = (status: string) => statusLabels[status] ?? status;

/** Honest, compact label separating client work from personal and concept projects. */
export function projectKind(p: Project) {
  if (p.classification === "Client work") return "Client work";
  if (/unofficial/i.test(p.type) || /unofficial/i.test(p.summary)) return "Unofficial concept";
  if (p.openSource) return "Open source";
  if (p.status === "demo") return "Concept demo";
  return "Personal project";
}

// Build-time integrity checks: a broken cross-reference fails the build instead of shipping.
for (const p of projects) {
  for (const shot of p.shots) media(shot.media);
  if (p.logo) media(p.logo);
  for (const id of p.related) if (!projectById(id)) throw new Error(`${p.id}: unknown related project ${id}`);
  for (const id of p.serviceIds) if (!serviceById(id)) throw new Error(`${p.id}: unknown service ${id}`);
}
for (const s of services) for (const id of s.projectIds) if (!projectById(id)) throw new Error(`${s.id}: unknown project ${id}`);
for (const t of testimonials) media(t.avatar);
