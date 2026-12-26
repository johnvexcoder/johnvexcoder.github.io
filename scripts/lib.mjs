// Shared by the build scripts: where things are and which routes must exist.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
export const out = join(root, "out");
export const origin = (process.env.NEXT_PUBLIC_SITE_URL || "https://johnvexcoder.github.io").replace(/\/+$/, "");
export const indexable = (process.env.SITE_INDEXING || "production") === "production";

const json = (file) => JSON.parse(readFileSync(join(root, "content", file), "utf8"));
export const projects = json("projects.json");
export const services = json("services.json").services;

/** Kept deliberately separate from lib/routes.ts so the export check is an independent cross-check. */
export const canonicalRoutes = [
  "/",
  "/about/",
  "/services/",
  ...services.map((s) => `/services/${s.id}/`),
  "/projects/",
  ...projects.map((p) => `/projects/${p.id}/`),
  "/contact/",
  "/privacy-policy/",
  "/terms-and-conditions/",
];

export const legacyRedirects = { "/work/": "/projects/", "/projects/starbucks-login/": "/projects/starbucks-portal/", "/demos/smart-expense/": "/projects/smart-expense/", ...Object.fromEntries(projects.map((p) => [`/work/${p.id}/`, `/projects/${p.id}/`])) };

export function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

export const escapeHtml = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/**
 * IndexNow key. Public by design: search engines that receive a change notice fetch /<key>.txt from this
 * site and accept the notice only if the file holds this exact value. It proves the notice comes from the
 * site's owner; it grants no access to anything. Changing it means the next notice re-verifies the new file.
 */
export const indexNowKey = "7a1acdb3d5592e8e9dc558cb49fce15c";
export const indexNowKeyFile = `${indexNowKey}.txt`;

/** Where the date each page last changed is recorded. Committed, so dates survive between builds. */
export const lastmodFile = join(root, "content", "lastmod.json");
// The site's calendar day in the Philippines (UTC+8), as YYYY-MM-DD. Change dates follow the owner's day,
// not the build machine's, so a CI runner and a laptop agree and an evening change in Manila is not dated the day before.
export const siteToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

const text = (html) =>
  html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * A fingerprint of what a visitor and a search engine read on a page: title, description, the text and
 * image descriptions inside <main>, and the structured data. Scripts, styles, file hashes and the shared
 * header and footer are left out, so a rebuild that changes none of the content gives the same value.
 */
export function fingerprint(html) {
  const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? "";
  const parts = [
    html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "",
    html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "",
    text(main),
    [...main.matchAll(/\salt="([^"]*)"/g)].map((m) => m[1]).join("|"),
    [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("|"),
  ];
  return createHash("sha256").update(parts.join("\n")).digest("hex").slice(0, 16);
}

/** Content images of a page for the image sitemap: described pictures inside <main>, not icons or logos. */
export function pageImages(html) {
  const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? "";
  const found = [];
  for (const tag of main.match(/<img\b[^>]*>/g) ?? []) {
    const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
    const alt = tag.match(/\salt="([^"]*)"/)?.[1];
    if (!src || !alt || !/^\/media\/(projects|person)\//.test(src)) continue;
    if (!found.includes(src)) found.push(src);
  }
  return found;
}
