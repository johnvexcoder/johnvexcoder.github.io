/** Pure form rules shared by the three workflows. No imports, so Node's test runner can load this file directly. */
export const inquiryServices = [
  { id: "business-websites", label: "Business website" },
  { id: "website-redesign", label: "Website redesign" },
  { id: "technical-seo", label: "Technical SEO and website optimization" },
  { id: "website-performance", label: "Website performance optimization" },
  { id: "custom-solutions", label: "Custom application" },
  { id: "booking-systems", label: "Booking and reservation system" },
  { id: "cms-solutions", label: "Custom CMS" },
  { id: "crm-development", label: "Custom CRM" },
  { id: "admin-dashboard-development", label: "Admin dashboard or internal tool" },
  { id: "portfolio-websites", label: "Portfolio website" },
  { id: "website-care", label: "Website care and maintenance" },
  { id: "other", label: "Something else" },
] as const;

export const inquiryTimelines = ["Exploring options", "Within a month", "1–3 months", "3–6 months", "Flexible — discuss with me"] as const;
export const inquiryCurrencies = ["PHP", "USD", "AUD", "GBP", "SGD", "EUR", "Other"] as const;
export const reviewServices = ["Portfolio Website", "Business Website", "Web Development", "WordPress", "E-Commerce", "Website Maintenance", "UI / Web Design", "Infrastructure / Deployment", "Technical Support", "Other"] as const;

/** Returns the id only when it names a real inquiry service; anything else from a URL is ignored. */
export const resolveService = (value: string | null | undefined): string | null =>
  inquiryServices.some((s) => s.id === value) ? (value as string) : null;

export type Values = Record<string, string | string[] | undefined>;
export type Errors = Record<string, string>;

const text = (v: Values, key: string) => (typeof v[key] === "string" ? (v[key] as string).trim() : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function identity(v: Values, errors: Errors) {
  const name = text(v, "name");
  if (!name) errors.name = "Enter your name.";
  else if (name.length > 100) errors.name = "Keep your name under 100 characters.";
  const email = text(v, "email");
  if (!email) errors.email = "Enter your email address.";
  else if (!EMAIL.test(email) || email.length > 254) errors.email = "Enter a valid email address, like name@example.com.";
}

function httpUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validateQuick(v: Values): Errors {
  const errors: Errors = {};
  identity(v, errors);
  const message = text(v, "message");
  if (!message) errors.message = "Write a short message.";
  else if (message.length > 5000) errors.message = "Keep the message under 5,000 characters.";
  if (text(v, "subject").length > 160) errors.subject = "Keep the subject under 160 characters.";
  return errors;
}

export function validateInquiry(v: Values): Errors {
  const errors: Errors = {};
  identity(v, errors);
  const chosen = Array.isArray(v.services) ? v.services : [];
  if (!chosen.some((id) => resolveService(id))) errors.services = "Choose at least one project type.";
  const message = text(v, "message");
  if (!message) errors.message = "Describe what you need.";
  else if (message.length < 20) errors.message = "Add a little more detail — at least 20 characters.";
  else if (message.length > 10000) errors.message = "Keep the description under 10,000 characters.";
  const website = text(v, "website");
  if (website && (!httpUrl(website) || website.length > 2048)) errors.website = "Use a complete address, like https://example.com.";
  if (text(v, "company").length > 120) errors.company = "Keep this under 120 characters.";
  if (text(v, "budget").length > 100) errors.budget = "Keep this under 100 characters.";
  if (text(v, "requirements").length > 5000) errors.requirements = "Keep this under 5,000 characters.";
  return errors;
}

export function validateReview(v: Values): Errors {
  const errors: Errors = {};
  identity(v, errors);
  if (text(v, "name").length > 60) errors.name = "Keep your name under 60 characters.";
  if (!(reviewServices as readonly string[]).includes(text(v, "service"))) errors.service = "Choose the project or service.";
  if (!/^[1-5]$/.test(text(v, "rating"))) errors.rating = "Choose a rating from 1 to 5.";
  const review = text(v, "message");
  if (review.length < 20) errors.message = "Write at least 20 characters.";
  else if (review.length > 600) errors.message = "Keep the review under 600 characters.";
  const url = text(v, "projectUrl");
  if (url && (!httpUrl(url) || url.length > 250)) errors.projectUrl = "Use a complete address, like https://example.com.";
  if (text(v, "company").length > 80) errors.company = "Keep this under 80 characters.";
  if (v.permission !== "yes") errors.permission = "Confirm that the review may be displayed publicly.";
  return errors;
}

/** Interprets a Web3Forms response. Success is shown only when the provider confirms it. */
export function interpretResponse(status: number, body: unknown): { ok: true } | { ok: false; message: string } {
  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  if (status >= 200 && status < 300 && record.success === true) return { ok: true };
  if (status === 429) return { ok: false, message: "The form has reached a temporary sending limit. Your entries are still here — wait a few minutes, then send again." };
  const detail = typeof record.message === "string" ? record.message : "";
  if (/captcha|verification|challenge/i.test(detail)) return { ok: false, message: "The verification was not accepted. Complete it again, then resend. Your entries are still here." };
  if (status >= 500) return { ok: false, message: "The message service is unavailable right now. Your entries are still here — try again shortly or use email." };
  return { ok: false, message: "The message was not accepted. Your entries are still here — complete the verification again to resend, or use email." };
}
