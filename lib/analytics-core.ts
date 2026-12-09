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
  contact_submission_success: ["form_source"],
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

export const ownedCookie = (name: string, prefix: string, measurementId: string) =>
  name === `${prefix}_ga` || name.startsWith(`${prefix}_ga_`) || name === "_ga" || name === `_ga_${measurementId.replace(/^G-/, "")}`;
