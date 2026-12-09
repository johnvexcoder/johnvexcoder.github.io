import type { Metadata } from "next";
import { absoluteUrl, site, sameAs } from "./site";

type PageSeo = {
  /** Full document title, used exactly as written. */
  title: string;
  description: string;
  path: string;
  /** Slug of a generated 1200×630 card in /og/. */
  card?: string;
  cardAlt?: string;
  type?: "website" | "article" | "profile";
  noindex?: boolean;
};

export const CARD = { width: 1200, height: 630, type: "image/jpeg" } as const;
export const cardUrl = (slug = "default") => absoluteUrl(`/og/${slug}.jpg`);

export function pageMetadata({ title, description, path, card = "default", cardAlt, type = "website", noindex }: PageSeo): Metadata {
  const url = absoluteUrl(path);
  const image = cardUrl(card);
  const alt = cardAlt ?? `${title.replace(/\s*[|—]\s*J0hnvexcoder.*$/, "")} — J0hnvexcoder`;
  const index = site.indexable && !noindex;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: { index, follow: true, googleBot: { index, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    openGraph: {
      title, description, url, type, siteName: site.name, locale: site.locale,
      images: [{ url: image, secureUrl: image, width: CARD.width, height: CARD.height, type: CARD.type, alt }],
    },
    twitter: { card: "summary_large_image", title, description, creator: site.twitter, images: [{ url: image, alt }] },
  };
}

const ID = { person: absoluteUrl("/#person"), website: absoluteUrl("/#website") };

const ID_PHOTO = absoluteUrl("/#photo");
const PERSON_DESCRIPTION =
  "John Angelo De Joya, known professionally as J0hnvexcoder, is a freelance full-stack web developer based in Bulacan, Philippines. He designs and builds websites, full-stack web applications and the Linux systems they run on, for clients in the Philippines and remote teams abroad.";

/** The portrait used on the About page: a real photograph, so the person is not represented by a social card. */
const photoSchema = {
  "@type": "ImageObject",
  "@id": ID_PHOTO,
  url: absoluteUrl("/media/person/desk-1122.webp"),
  contentUrl: absoluteUrl("/media/person/desk-1122.webp"),
  width: 1122,
  height: 1402,
  caption: "John Angelo De Joya at his desk, working on a ThinkPad",
};

/** One person, described the same way on every page. Every fact here is stated visibly on the site. */
export const personSchema = () => ({
  "@type": "Person",
  "@id": ID.person,
  name: site.person,
  alternateName: [site.name, "Johnvexcoder", "johnvexcoder", "John De Joya"],
  jobTitle: "Freelance Full-Stack Web Developer",
  description: PERSON_DESCRIPTION,
  url: absoluteUrl("/"),
  mainEntityOfPage: absoluteUrl("/about/"),
  image: { "@id": ID_PHOTO },
  email: "mailto:johnangelodejoya@gmail.com",
  address: { "@type": "PostalAddress", addressRegion: "Bulacan", addressCountry: "PH" },
  homeLocation: { "@type": "Place", name: "Bulacan, Philippines" },
  sameAs,
  knowsAbout: ["Web development", "Full-stack applications", "Technical SEO", "Linux", "Docker", "Proxmox", "Networking", "Self-hosting"],
});

export const websiteSchema = (description: string) => ({
  "@type": "WebSite",
  "@id": ID.website,
  url: absoluteUrl("/"),
  name: site.name,
  alternateName: ["johnvexcoder", "John Angelo De Joya Portfolio"],
  description,
  inLanguage: site.language,
  author: { "@id": ID.person },
});

export const breadcrumbSchema = (trail: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.path) })),
});

export const webPageSchema = (page: { path: string; name: string; description: string; type?: string }) => ({
  "@type": page.type ?? "WebPage",
  "@id": absoluteUrl(`${page.path}#webpage`),
  url: absoluteUrl(page.path),
  name: page.name,
  description: page.description,
  inLanguage: site.language,
  isPartOf: { "@id": ID.website },
});

export const refs = { person: { "@id": ID.person }, website: { "@id": ID.website } };

/**
 * One JSON-LD graph per page; "<" is escaped so content can never close the script element.
 * Structured data is read one page at a time, so every graph carries the person, the photograph and the
 * website it refers to instead of pointing at a definition on another page.
 */
export function graph(...nodes: object[]) {
  const ids = new Set(nodes.map((node) => (node as { "@id"?: string })["@id"]));
  const all = [...nodes];
  if (!ids.has(ID.website)) all.push({ "@type": "WebSite", "@id": ID.website, url: absoluteUrl("/"), name: site.name, inLanguage: site.language, author: { "@id": ID.person } });
  if (!ids.has(ID.person)) all.push(personSchema());
  all.push(photoSchema);
  return JSON.stringify({ "@context": "https://schema.org", "@graph": all }).replaceAll("<", "\\u003c");
}
