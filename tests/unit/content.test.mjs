import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inquiryServices } from "../../lib/validation.ts";

const read = (name) => JSON.parse(readFileSync(new URL(`../../content/${name}.json`, import.meta.url), "utf8"));
const projects = read("projects");
const { services } = read("services");
const testimonials = read("testimonials");
const unique = (list) => new Set(list).size === list.length;
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

test("there are 26 project case studies and 9 service pages", () => {
  assert.equal(projects.length, 26);
  assert.equal(services.length, 9);
});

test("ids are unique and safe to use in addresses", () => {
  for (const list of [projects, services]) {
    assert.ok(unique(list.map((item) => item.id)));
    for (const { id } of list) assert.match(id, slug);
  }
});

test("every project and service has its own description for search", () => {
  const described = [...projects.map((p) => [p.id, p.metaDescription]), ...services.map((s) => [s.id, s.description])];
  for (const [id, description] of described) {
    assert.ok(description?.trim(), `${id}: description`);
    assert.ok(description.length >= 70 && description.length <= 165, `${id}: description is ${description.length} characters`);
  }
  assert.ok(unique(described.map(([, description]) => description)), "descriptions are unique");
  assert.ok(unique(services.map((s) => s.title)), "service titles are unique");
});

test("cross-references point at things that exist", () => {
  const projectIds = new Set(projects.map((p) => p.id));
  const serviceIds = new Set(services.map((s) => s.id));
  for (const p of projects) {
    for (const id of p.related ?? []) assert.ok(projectIds.has(id), `${p.id} → ${id}`);
    for (const id of p.serviceIds ?? []) assert.ok(serviceIds.has(id), `${p.id} → ${id}`);
  }
  for (const s of services) for (const id of s.projectIds ?? []) assert.ok(projectIds.has(id), `${s.id} → ${id}`);
});

test("every service page can be preselected on the inquiry form", () => {
  const selectable = new Set(inquiryServices.map((s) => s.id));
  for (const s of services) assert.ok(selectable.has(s.id), s.id);
});

test("project screenshots have alternative text", () => {
  for (const p of projects) for (const shot of p.shots ?? []) assert.ok(shot.alt?.trim().length > 8, `${p.id}: ${shot.media}`);
});

test("testimonials carry a name, a quote and a rating from 1 to 5", () => {
  for (const t of testimonials) {
    assert.ok(t.name?.trim() && t.quote?.trim(), t.id);
    assert.ok(Number.isInteger(t.rating) && t.rating >= 1 && t.rating <= 5, t.id);
  }
});
