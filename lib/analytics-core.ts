/** Pure analytics rules: consent values, event allowlist and sanitizing. No imports. */
export const CONSENT_KEY = "j0hnvexcoder-analytics-consent";
export type Consent = "granted" | "denied";
export const parseConsent = (value: unknown): Consent | null => (value === "granted" || value === "denied" ? value : null);

/** Only these events and parameter names are ever sent. Values must be short identifier-like tokens. */
export const events: Record<string, readonly string[]> = {
  service_inquiry_click: ["service_id", "location"],
  service_explore: ["service_id", "location"],
  project_explore: ["project", "action", "location"],
  project_demo: ["project", "action", "location"],
  project_reference: ["project", "action", "location"],
  // Sent only after the form provider confirms delivery. form_type separates a project inquiry from a quick message.
  contact_submission_success: ["form_source", "form_type"],
  // First interaction with a contact form. Intent only: nothing has been sent.
  contact_form_start: ["form_source", "form_type"],
  review_submitted: [],
  contact_email_click: ["location"],
  contact_social_click: ["network", "location"],
  resume_download: ["location"],
  privacy_open: ["location"],
};

const TOKEN = /^[a-z0-9][a-z0-9_-]{0,59}$/;

export function sanitizeEvent(name: string, params: Record<string, unknown> = {}) {
  // Own keys only: a name such as "__proto__" must not resolve to something inherited.
  if (!Object.hasOwn(events, name)) return null;
  const allowed = events[name];
  const clean: Record<string, string> = {};
  for (const key of allowed) {
    const value = params[key];
    if (typeof value === "string" && TOKEN.test(value)) clean[key] = value;
  }
  return clean;
}

/** Page views report only known public routes; anything else is reported as the 404 route, never the raw URL. */
export function sanitizePath(pathname: string, known: readonly string[]) {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return known.includes(path) ? path : "/404/";
}

/**
 * After a client-side navigation the framework swaps the document title a moment after the route changes,
 * and for an instant there may be none, or the title of the page the visit started on: that one is part of
 * the server-rendered document and shows through whenever no newer title is in place. A page view waits for
 * a title that is present, new and not that first one (`entry`, omitted when the visitor is back on that
 * page). A full page load already has its title, and two pages that share one fall back to a short timeout.
 */
export const titleReady = (current: string, previous: string, entry = "") => current.trim() !== "" && current !== previous && current !== entry;
export const TITLE_WAIT_MS = 1500;

export const ownedCookie = (name: string, prefix: string, measurementId: string) =>
  name === `${prefix}_ga` || name.startsWith(`${prefix}_ga_`) || name === "_ga" || name === `_ga_${measurementId.replace(/^G-/, "")}`;
