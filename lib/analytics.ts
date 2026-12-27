"use client";
import { integrations } from "./site";
import { CONSENT_KEY, parseConsent, sanitizeEvent, sanitizePath, ownedCookie, titleReady, TITLE_WAIT_MS, type Consent } from "./analytics-core";

const ID = integrations.gaMeasurementId;
const COOKIE_PREFIX = "j0portfolio";
const SCRIPT_ID = "j0-ga4";
type Gtag = (...args: unknown[]) => void;
declare global { interface Window { dataLayer?: unknown[]; gtag?: Gtag } }

let memory: Consent | null = null;
let initialized = false;
let lastPath: string | null = null;
let lastLocation: string | null = null;
let lastTitle = "";
/** The page this document was loaded on. Its title stays in the document for the whole visit. */
let entry: { path: string; title: string } | null = null;
/** A page view still waiting for its title; calling it sends it now. */
let pending: (() => void) | null = null;
const listeners = new Set<() => void>();

export function getConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try { return parseConsent(localStorage.getItem(CONSENT_KEY)) ?? memory; } catch { return memory; }
}
export const subscribeConsent = (fn: () => void) => {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => { if (e.key === CONSENT_KEY || e.key === null) fn(); };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(fn); window.removeEventListener("storage", onStorage); };
};

/** Measurement only runs on the production host. A session flag lets automated tests exercise the flow against a stubbed network. */
function hostAllowed() {
  if (location.origin === integrations.gaOrigin) return true;
  try { return sessionStorage.getItem("j0-analytics-e2e") === "1"; } catch { return false; }
}

function start() {
  if (initialized || !hostAllowed()) return;
  initialized = true;
  (window as unknown as Record<string, unknown>)[`ga-disable-${ID}`] = false;
  window.dataLayer = window.dataLayer || [];
  // gtag.js requires the Arguments object itself on the data layer.
  window.gtag = function gtag() { window.dataLayer!.push(arguments); };
  window.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  window.gtag("js", new Date());
  window.gtag("config", ID, {
    send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
    cookie_prefix: COOKIE_PREFIX, cookie_domain: "none", cookie_flags: "SameSite=Lax;Secure",
  });
  const script = document.createElement("script");
  script.id = SCRIPT_ID; script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.appendChild(script); // A blocked or failed script leaves the site fully functional.
}

function stop() {
  (window as unknown as Record<string, unknown>)[`ga-disable-${ID}`] = true;
  document.getElementById(SCRIPT_ID)?.remove();
  window.dataLayer = []; window.gtag = undefined;
  for (const pair of document.cookie.split(";")) {
    const name = pair.split("=")[0].trim();
    if (name && ownedCookie(name, COOKIE_PREFIX, ID))
      for (const domain of ["", `domain=${location.hostname};`]) document.cookie = `${name}=; Max-Age=0; path=/; ${domain} SameSite=Lax`;
  }
}

export function setConsent(value: Consent) {
  const wasRunning = initialized;
  memory = value;
  try { localStorage.setItem(CONSENT_KEY, value); } catch { /* choice lasts for this page only */ }
  if (value === "granted") start();
  else { stop(); initialized = false; lastPath = null; lastLocation = null; lastTitle = ""; pending?.(); }
  listeners.forEach((fn) => fn());
  // The loaded library keeps timers alive; a reload is the only reliable way to end them after withdrawal.
  if (value === "denied" && wasRunning) location.reload();
}

/**
 * Call on every route change. Sends at most one view per distinct pathname transition.
 *
 * After a client-side navigation the new title arrives shortly after the route changes, so the view waits
 * for it (see titleReady) instead of reporting an empty or previous title. In-site navigations report the
 * previous page as the referrer; gtag would otherwise repeat the referrer of the first page load.
 */
export function trackPageView(pathname: string, knownRoutes: readonly string[]) {
  // Recorded before the consent check: a visitor may accept only after moving to another page.
  entry ??= { path: pathname, title: document.title };
  if (getConsent() !== "granted") return;
  start();
  if (!initialized || pathname === lastPath) return;
  lastPath = pathname;
  pending?.();
  const path = sanitizePath(pathname, knownRoutes);
  const location = `${integrations.gaOrigin}${path}`;
  const referrer = lastLocation;
  const previousTitle = lastTitle;
  const entryTitle = pathname === entry.path ? "" : entry.title;
  const ready = () => titleReady(document.title, previousTitle, entryTitle);
  lastLocation = location;

  let observer: MutationObserver | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const send = () => {
    observer?.disconnect();
    clearTimeout(timer);
    if (pending === send) pending = null;
    if (!initialized || getConsent() !== "granted") return;
    const title = path === "/404/" ? "Page not found" : document.title;
    lastTitle = title;
    window.gtag?.("event", "page_view", { page_location: location, page_title: title, ...(referrer ? { page_referrer: referrer } : {}), send_to: ID });
  };
  if (path === "/404/" || ready()) return send();
  pending = send;
  observer = new MutationObserver(() => ready() && send());
  observer.observe(document.head, { childList: true, subtree: true, characterData: true });
  timer = setTimeout(send, TITLE_WAIT_MS);
}

export function track(name: string, params: Record<string, unknown> = {}) {
  if (!initialized || getConsent() !== "granted") return;
  const clean = sanitizeEvent(name, params);
  if (clean) window.gtag?.("event", name, { ...clean, send_to: ID });
}
