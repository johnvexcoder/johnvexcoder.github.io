import test from "node:test";
import assert from "node:assert/strict";
import { parseConsent, sanitizeEvent, sanitizePath, ownedCookie, events, titleReady } from "../../lib/analytics-core.ts";

test("only an explicit stored choice counts as consent", () => {
  assert.equal(parseConsent("granted"), "granted");
  assert.equal(parseConsent("denied"), "denied");
  for (const value of [null, undefined, "", "true", "yes", "GRANTED", 1, {}]) assert.equal(parseConsent(value), null);
});

test("events outside the allowlist are dropped", () => {
  assert.equal(sanitizeEvent("form_message", { text: "hello" }), null);
  assert.equal(sanitizeEvent("__proto__", {}), null);
  assert.deepEqual(sanitizeEvent("review_submitted", { anything: "x" }), {});
});

test("only allowlisted parameters with identifier-like values are kept", () => {
  assert.deepEqual(sanitizeEvent("service_inquiry_click", { service_id: "business-websites", location: "hero", email: "ana@example.com" }), { service_id: "business-websites", location: "hero" });
});

test("personal or free-text values can never be sent", () => {
  const personal = ["ana@example.com", "Ana Reyes", "+63 933 104 5271", "https://example.com/?email=a@b.co", "hello world", "x".repeat(61), "", 42, null, { a: 1 }];
  for (const value of personal) assert.deepEqual(sanitizeEvent("contact_submission_success", { form_source: value }), {}, String(value));
});

test("no event accepts a parameter that could carry personal data", () => {
  const names = new Set(Object.values(events).flat());
  for (const name of names) assert.doesNotMatch(name, /name|email|phone|message|text|query|url|address|ip/i, name);
});

test("page views report known routes only, never the raw address", () => {
  const known = ["/", "/about/", "/projects/alpha/"];
  assert.equal(sanitizePath("/", known), "/");
  assert.equal(sanitizePath("/about", known), "/about/");
  assert.equal(sanitizePath("/projects/alpha/", known), "/projects/alpha/");
  for (const path of ["/reset/token-123/", "/contact/?email=ana@example.com", "/about/ana@example.com", "/nope"]) assert.equal(sanitizePath(path, known), "/404/");
});

test("only this site's analytics cookies are removed on withdrawal", () => {
  assert.ok(ownedCookie("j0portfolio_ga", "j0portfolio", "G-ABC123"));
  assert.ok(ownedCookie("j0portfolio_ga_ABC123", "j0portfolio", "G-ABC123"));
  assert.ok(ownedCookie("_ga", "j0portfolio", "G-ABC123"));
  assert.ok(ownedCookie("_ga_ABC123", "j0portfolio", "G-ABC123"));
  for (const name of ["session", "_ga_OTHER", "j0portfolio", "theme", "_gid_other"]) assert.equal(ownedCookie(name, "j0portfolio", "G-ABC123"), false, name);
});

test("a page view waits for a title that is present and belongs to the new page", () => {
  // Regression: the title is briefly empty, or still the previous page's, right after a client-side navigation.
  assert.equal(titleReady("", "Home | J0hnvexcoder"), false);
  assert.equal(titleReady("   ", ""), false);
  assert.equal(titleReady("Home | J0hnvexcoder", "Home | J0hnvexcoder"), false);
  assert.equal(titleReady("About | J0hnvexcoder", "Home | J0hnvexcoder"), true);
  // A full page load already has its title and nothing before it.
  assert.equal(titleReady("Home | J0hnvexcoder", ""), true);
});

test("a page view is not sent with the title of the page the visit started on", () => {
  // Regression: the server-rendered title of the first page stays in the document. Between the old page's title
  // being removed and the new one being added, document.title is briefly that first title again.
  const home = "Home | J0hnvexcoder", services = "Services | J0hnvexcoder";
  assert.equal(titleReady(home, services, home), false);
  assert.equal(titleReady("About | J0hnvexcoder", services, home), true);
  // Going back to the first page: its own title is the right one, so no entry title is passed.
  assert.equal(titleReady(home, services), true);
});

test("intent and confirmed delivery are separate events, and both say which form", () => {
  assert.deepEqual(sanitizeEvent("contact_form_start", { form_source: "contact-page", form_type: "project-inquiry", message: "hi" }), { form_source: "contact-page", form_type: "project-inquiry" });
  assert.deepEqual(sanitizeEvent("contact_submission_success", { form_source: "home-quick", form_type: "quick-contact" }), { form_source: "home-quick", form_type: "quick-contact" });
  // Clicking an email link is not an email sent: there is no "email sent" event to confuse it with.
  assert.equal(Object.hasOwn(events, "email_sent"), false);
});
