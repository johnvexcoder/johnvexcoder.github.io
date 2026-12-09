import test from "node:test";
import assert from "node:assert/strict";
import { validateQuick, validateInquiry, validateReview, resolveService, interpretResponse, inquiryServices, reviewServices } from "../../lib/validation.ts";

const quick = { name: "Ana Reyes", email: "ana@example.com", message: "Hello there." };
const inquiry = { name: "Ana Reyes", email: "ana@example.com", services: ["business-websites"], message: "We need a new website for our clinic." };
const review = { name: "Ana Reyes", email: "ana@example.com", service: reviewServices[0], rating: "5", message: "Clear communication and careful work.", permission: "yes" };

test("quick message: a complete entry passes", () => {
  assert.deepEqual(validateQuick(quick), {});
});

test("quick message: each missing field gets its own instruction", () => {
  const errors = validateQuick({});
  assert.deepEqual(Object.keys(errors).sort(), ["email", "message", "name"]);
  for (const text of Object.values(errors)) assert.match(text, /^[A-Z].*\.$/);
});

test("email addresses are checked for shape and length", () => {
  for (const email of ["ana", "ana@", "ana@example", "ana @example.com", "@example.com"]) assert.ok(validateQuick({ ...quick, email }).email, email);
  assert.ok(validateQuick({ ...quick, email: `${"a".repeat(250)}@example.com` }).email);
  assert.equal(validateQuick({ ...quick, email: "  ana@example.com  " }).email, undefined);
});

test("length limits are enforced", () => {
  assert.ok(validateQuick({ ...quick, name: "n".repeat(101) }).name);
  assert.ok(validateQuick({ ...quick, message: "m".repeat(5001) }).message);
  assert.ok(validateInquiry({ ...inquiry, message: "m".repeat(10001) }).message);
  assert.ok(validateReview({ ...review, message: "m".repeat(601) }).message);
  assert.ok(validateReview({ ...review, name: "n".repeat(61) }).name);
});

test("project inquiry: needs a known service and enough detail", () => {
  assert.deepEqual(validateInquiry(inquiry), {});
  assert.ok(validateInquiry({ ...inquiry, services: [] }).services);
  assert.ok(validateInquiry({ ...inquiry, services: ["made-up"] }).services);
  assert.ok(validateInquiry({ ...inquiry, services: undefined }).services);
  assert.ok(validateInquiry({ ...inquiry, message: "Too short" }).message);
});

test("website addresses must be plain http(s) URLs without credentials", () => {
  for (const website of ["example.com", "javascript:alert(1)", "ftp://example.com", "https://user:pass@example.com", "data:text/html,x"]) assert.ok(validateInquiry({ ...inquiry, website }).website, website);
  assert.equal(validateInquiry({ ...inquiry, website: "https://example.com/path?x=1" }).website, undefined);
  assert.ok(validateReview({ ...review, projectUrl: "javascript:alert(1)" }).projectUrl);
});

test("review: rating, service and publication permission are required", () => {
  assert.deepEqual(validateReview(review), {});
  for (const rating of ["0", "6", "", "five", "3.5"]) assert.ok(validateReview({ ...review, rating }).rating, rating);
  assert.ok(validateReview({ ...review, service: "Not a service" }).service);
  assert.ok(validateReview({ ...review, permission: undefined }).permission);
  assert.ok(validateReview({ ...review, message: "Too short" }).message);
});

test("a service id from the address bar is used only when it is a real one", () => {
  for (const { id } of inquiryServices) assert.equal(resolveService(id), id);
  for (const value of [null, undefined, "", "<script>", "Business-Websites", "business-websites ", "../admin"]) assert.equal(resolveService(value), null);
});

test("success is reported only when the provider confirms it", () => {
  assert.deepEqual(interpretResponse(200, { success: true }), { ok: true });
  for (const [status, body] of [[200, { success: false }], [200, null], [200, "ok"], [200, { success: "true" }], [302, { success: true }], [500, { success: true }]]) {
    assert.equal(interpretResponse(status, body).ok, false, `${status} ${JSON.stringify(body)}`);
  }
});

test("failures explain what happened and that entries are kept", () => {
  const limited = interpretResponse(429, {});
  assert.match(limited.message, /limit/i);
  assert.match(interpretResponse(400, { success: false, message: "Invalid hCaptcha response" }).message, /verification/i);
  assert.match(interpretResponse(503, null).message, /unavailable/i);
  for (const result of [limited, interpretResponse(400, {}), interpretResponse(503, null)]) assert.match(result.message, /entries are still here/i);
});
