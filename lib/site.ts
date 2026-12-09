/** Single source of truth for identity, public identifiers and navigation. */
const configuredOrigin = (process.env.NEXT_PUBLIC_SITE_URL || "https://johnvexcoder.github.io").replace(/\/+$/, "");

export const site = {
  origin: configuredOrigin,
  name: "J0hnvexcoder",
  person: "John Angelo De Joya",
  locale: "en_PH",
  language: "en-PH",
  /** Production builds are indexable; any other value produces noindex pages and an empty sitemap. */
  indexable: (process.env.SITE_INDEXING || "production") === "production",
  tagline: "I don't just fix what's broken, I build what lasts.",
  closing: "Let's build something that lasts.",
  resume: { href: "/John%20Angelo%20De%20Joya%20-%20Johnvexcoder.pdf", fileName: "John Angelo De Joya - Johnvexcoder.pdf" },
  twitter: "@johnvexcoder",
} as const;

/**
 * Public, browser-facing identifiers carried over from the previous portfolio.
 * None of these is a credential: Web3Forms documents its access key as public,
 * the hCaptcha value is the site key (not the secret) and the GA4 ID is a measurement ID.
 */
export const integrations = {
  web3formsEndpoint: "https://api.web3forms.com/submit",
  web3formsAccessKey: "e3a6dce6-8fe3-491f-b09c-ec0fc353846a",
  hcaptchaSiteKey: "50b2fe65-b00b-4b9e-ad62-3ba471098be2",
  gaMeasurementId: "G-11E1T1HREX",
  gaOrigin: "https://johnvexcoder.github.io",
} as const;

export const absoluteUrl = (path = "/") => `${site.origin}${path.startsWith("/") ? path : `/${path}`}`;

export const contactChannels = [
  { id: "email", label: "Email", href: "mailto:johnangelodejoya@gmail.com", text: "johnangelodejoya@gmail.com" },
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/johnvexcoder/", text: "linkedin.com/in/johnvexcoder" },
  { id: "github", label: "GitHub", href: "https://github.com/johnvexcoder", text: "github.com/johnvexcoder" },
  { id: "whatsapp", label: "WhatsApp", href: "https://wa.me/639331045271", text: "+63 933 104 5271" },
  { id: "telegram", label: "Telegram", href: "https://t.me/j0hnvexcoder", text: "@j0hnvexcoder" },
  { id: "x", label: "X", href: "https://x.com/johnvexcoder", text: "@johnvexcoder" },
  { id: "upwork", label: "Upwork", href: "https://www.upwork.com/freelancers/~0139e1651f7aab54b3", text: "Upwork profile" },
] as const;

export const sameAs = contactChannels.filter((c) => ["linkedin", "github", "x", "telegram", "upwork"].includes(c.id)).map((c) => c.href);

export const primaryNav = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About" },
  { href: "/services/", label: "Services" },
  { href: "/projects/", label: "Projects" },
] as const;

export const contactHref = (serviceId?: string) => (serviceId ? `/contact/?service=${encodeURIComponent(serviceId)}` : "/contact/");
