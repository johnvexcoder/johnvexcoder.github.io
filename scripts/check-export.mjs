// Validates the static export before it can be deployed. Fails the build on any release-critical fault:
// missing routes, wrong canonicals, duplicate titles, broken internal links, sitemap drift, bad redirects.
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import sharp from "sharp";
import { canonicalRoutes, fingerprint, indexable, indexNowKey, indexNowKeyFile, lastmodFile, legacyRedirects, origin, out, siteToday, walk } from "./lib.mjs";

const problems = [];
const fail = (message) => problems.push(message);
const read = (path) => readFileSync(join(out, path), "utf8");
const has = (path) => existsSync(join(out, path));
const attr = (html, pattern) => html.match(pattern)?.[1];
const decode = (value) => value?.replaceAll("&amp;", "&").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">");

if (!existsSync(out)) {
  console.error("check-export: out/ not found.");
  process.exit(1);
}

// 1. Every canonical route is a real document with its own metadata.
const titles = new Map();
const descriptions = new Map();
const cards = new Set();
for (const route of canonicalRoutes) {
  const file = join(route, "index.html");
  if (!has(file)) {
    fail(`missing page: ${route}`);
    continue;
  }
  const html = read(file);
  const title = decode(attr(html, /<title>([^<]*)<\/title>/));
  const description = decode(attr(html, /<meta name="description" content="([^"]*)"/));
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  const robots = attr(html, /<meta name="robots" content="([^"]*)"/) ?? "";
  const image = attr(html, /<meta property="og:image" content="([^"]*)"/);
  if (!title) fail(`${route}: no <title>`);
  else if (titles.has(title)) fail(`${route}: title duplicates ${titles.get(title)}`);
  else titles.set(title, route);
  if (title && title.length > 70) fail(`${route}: title is ${title.length} characters`);
  if (!description) fail(`${route}: no meta description`);
  else if (descriptions.has(description)) fail(`${route}: description duplicates ${descriptions.get(description)}`);
  else descriptions.set(description, route);
  if (description && (description.length < 70 || description.length > 170)) fail(`${route}: description is ${description.length} characters`);
  if (canonical !== origin + route) fail(`${route}: canonical is ${canonical}`);
  if (indexable && /noindex/.test(robots)) fail(`${route}: noindex in a production build`);
  if (!indexable && !/noindex/.test(robots)) fail(`${route}: preview build is indexable`);
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) fail(`${route}: expected exactly one <h1>`);
  if (!/<html[^>]* lang="en-PH"/.test(html)) fail(`${route}: missing lang`);
  if (!image) fail(`${route}: no og:image`);
  else cards.add(image);
  for (const key of ["og:title", "og:description", "og:url", "twitter:card", "twitter:image"]) if (!new RegExp(`(property|name)="${key}"`).test(html)) fail(`${route}: missing ${key}`);
  if (/href="\/work\//.test(html)) fail(`${route}: links to a retired /work/ URL`);
  if (decode(attr(html, /<meta property="og:url" content="([^"]*)"/)) !== origin + route) fail(`${route}: og:url differs from the canonical address`);
  if (image && !image.startsWith(origin + "/")) fail(`${route}: og:image is not an absolute address on this site`);
  for (const tag of (html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? "").match(/<img\b[^>]*>/g) ?? []) {
    if (!/\salt="/.test(tag)) fail(`${route}: image without an alt attribute: ${tag.slice(0, 80)}`);
    if (!/\swidth="/.test(tag) || !/\sheight="/.test(tag)) fail(`${route}: image without dimensions: ${tag.slice(0, 80)}`);
  }
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!blocks.length) fail(`${route}: no structured data`);
  // Structured data is read one page at a time: everything a page points at must be defined on that page,
  // every address must be absolute, and the same person must be named everywhere.
  for (const block of blocks) {
    let data;
    try {
      data = JSON.parse(block[1]);
    } catch {
      continue; // reported below
    }
    const defined = new Set();
    const referenced = new Set();
    const visit = (node, top) => {
      if (Array.isArray(node)) return node.forEach((n) => visit(n, top));
      if (!node || typeof node !== "object") return;
      const keys = Object.keys(node);
      if (node["@id"]) (keys.length === 1 ? referenced : defined).add(node["@id"]);
      for (const [key, value] of Object.entries(node)) {
        if (value === "" || value === null || (Array.isArray(value) && !value.length)) fail(`${route}: empty "${key}" in structured data`);
        if (typeof value === "string" && /^(url|item|contentUrl|@id|mainEntityOfPage)$/.test(key) && !/^https:\/\//.test(value)) fail(`${route}: "${key}" is not an absolute https address`);
        visit(value, false);
      }
    };
    visit(data["@graph"] ?? data, true);
    for (const id of referenced) if (!defined.has(id)) fail(`${route}: structured data points at ${id}, which this page does not define`);
    if (!defined.has(`${origin}/#person`)) fail(`${route}: structured data does not describe the person`);
  }
  for (const block of blocks) {
    try {
      const data = JSON.parse(block[1]);
      if (JSON.stringify(data).includes("aggregateRating")) fail(`${route}: structured data contains a rating`);
    } catch {
      fail(`${route}: structured data does not parse`);
    }
  }
}

// 2. Social cards exist and are the stated size.
for (const card of cards) {
  const path = card.replace(origin, "");
  if (!has(path)) {
    fail(`missing social card: ${path}`);
    continue;
  }
  const meta = await sharp(join(out, path)).metadata();
  if (meta.width !== 1200 || meta.height !== 630 || meta.format !== "jpeg") fail(`${path}: expected a 1200×630 JPEG, found ${meta.width}×${meta.height} ${meta.format}`);
}

// 3. Sitemap and robots agree with the route list.
if (!has("sitemap.xml")) fail("missing sitemap.xml");
else {
  const listed = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const expected = indexable ? canonicalRoutes.map((route) => origin + route) : [];
  for (const url of expected) if (!listed.includes(url)) fail(`sitemap is missing ${url}`);
  for (const url of listed) if (!expected.includes(url)) fail(`sitemap lists an unexpected URL: ${url}`);
  if (new Set(listed).size !== listed.length) fail("sitemap has duplicate URLs");
  const xml = read("sitemap.xml");
  if (!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>') || !xml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')) fail("sitemap.xml: wrong declaration or namespace");
  for (const m of xml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)) if (!m[1].startsWith(origin + "/") || !has(m[1].replace(origin, ""))) fail(`sitemap image does not exist: ${m[1]}`);
  // The plain-text companion lists exactly the same URLs, one per line, and nothing else.
  if (indexable) {
    if (!has("sitemap.txt")) fail("missing sitemap.txt");
    else {
      const text = read("sitemap.txt");
      const lines = text.split("\n");
      if (lines.pop() !== "" || lines.join("\n") !== listed.join("\n")) fail("sitemap.txt does not list exactly the URLs of sitemap.xml, one per line");
      if (/[^\x21-\x7e\n]/.test(text)) fail("sitemap.txt contains characters other than printable ASCII URLs");
    }
  } else if (has("sitemap.txt")) fail("a preview build must not publish sitemap.txt");
  // IndexNow verifies each change notice by fetching this file, so it must hold the key and nothing else.
  if (indexable) {
    if (!has(indexNowKeyFile)) fail(`missing the IndexNow key file ${indexNowKeyFile}`);
    else if (read(indexNowKeyFile) !== indexNowKey) fail(`${indexNowKeyFile} does not contain exactly the IndexNow key`);
  } else if (has(indexNowKeyFile)) fail("a preview build must not publish the IndexNow key file");
  // Change dates must be the recorded ones, and the record must describe the pages as they are now.
  if (indexable) {
    const recorded = existsSync(lastmodFile) ? JSON.parse(readFileSync(lastmodFile, "utf8")) : {};
    const today = siteToday();
    for (const route of canonicalRoutes) {
      if (!has(join(route, "index.html"))) continue;
      const entry = recorded[route];
      if (!entry || entry.hash !== fingerprint(read(join(route, "index.html")))) fail(`${route}: content/lastmod.json is out of date. Build locally and commit that file.`);
      else if (!/^\d{4}-\d\d-\d\d$/.test(entry.date) || entry.date > today) fail(`${route}: recorded change date ${entry.date} is not a past date`);
      else if (!xml.includes(`<loc>${origin + route}</loc>\n    <lastmod>${entry.date}</lastmod>`)) fail(`${route}: sitemap date differs from the record`);
    }
  }
}
if (!has("robots.txt")) fail("missing robots.txt");
else {
  const robots = read("robots.txt");
  // Each group of user agents and the rules that follow it.
  const groups = [];
  let current = null;
  for (const line of robots.split("\n").map((l) => l.trim())) {
    const [, key, value] = line.match(/^([A-Za-z-]+):\s*(.*)$/) ?? [];
    if (!key) continue;
    if (/^user-agent$/i.test(key)) {
      if (!current || current.rules.length) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(value.toLowerCase());
    } else if (current && /^(allow|disallow)$/i.test(key)) current.rules.push(`${key.toLowerCase()}:${value}`);
  }
  const blocked = (agent) => (groups.find((g) => g.agents.includes(agent.toLowerCase())) ?? groups.find((g) => g.agents.includes("*")))?.rules.includes("disallow:/") ?? false;
  if (indexable) {
    if (!robots.includes(`Sitemap: ${origin}/sitemap.xml`)) fail("robots.txt does not name the sitemap");
    // Search crawlers and user-triggered fetchers must never be shut out by accident.
    for (const agent of ["*", "Googlebot", "bingbot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User", "Applebot", "DuckDuckBot", "DuckAssistBot"]) if (blocked(agent)) fail(`robots.txt blocks ${agent}`);
  }
  if (!indexable && !/Disallow: \/\s*$/m.test(robots)) fail("preview robots.txt must disallow crawling");
}

// 4. Retired URLs each have a redirect document pointing at the right place.
for (const [from, to] of Object.entries(legacyRedirects)) {
  const file = join(from, "index.html");
  if (!has(file)) {
    fail(`missing redirect document: ${from}`);
    continue;
  }
  const html = read(file);
  const target = origin + to;
  if (!html.includes(`<link rel="canonical" href="${target}">`)) fail(`${from}: canonical does not point to ${to}`);
  if (!html.includes(`content="0; url=${target}"`)) fail(`${from}: refresh does not point to ${to}`);
  if (!html.includes(`<a href="${target}">`)) fail(`${from}: no visible link to ${to}`);
  if (!has(join(to, "index.html"))) fail(`${from}: destination ${to} does not exist`);
}

// 5. The 404 document, brand assets and verification files.
if (!has("404.html")) fail("missing 404.html");
else if (!/<meta name="robots" content="[^"]*noindex/.test(read("404.html"))) fail("404.html must be noindex");
for (const file of ["favicon.ico", "icon.svg", "apple-touch-icon.png", "google1c03abb64b8da92a.html", ".nojekyll", "llms.txt", "John Angelo De Joya - Johnvexcoder.pdf"]) if (!has(file)) fail(`missing ${file}`);

// 6. Every internal link, script, stylesheet and image in every HTML document resolves to a file.
const htmlFiles = walk(out).filter((file) => file.endsWith(".html"));
const checked = new Map();
const resolves = (path) => {
  if (checked.has(path)) return checked.get(path);
  let clean;
  try {
    clean = decodeURIComponent(path.split("#")[0].split("?")[0]);
  } catch {
    clean = path;
  }
  const target = join(out, clean);
  const ok = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, "index.html")));
  checked.set(path, ok);
  return ok;
};
let links = 0;
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const page = "/" + relative(out, file);
  const refs = [...html.matchAll(/\s(?:href|src)="(\/[^"/][^"]*|\/)"/g)].map((m) => decode(m[1]));
  for (const set of html.matchAll(/\ssrcset="([^"]+)"/gi)) for (const part of set[1].split(",")) refs.push(decode(part.trim().split(/\s+/)[0]));
  for (const ref of refs) {
    if (!ref.startsWith("/") || ref.startsWith("//")) continue;
    links++;
    if (!resolves(ref)) fail(`${page}: broken reference ${ref}`);
    else if (/^\/[^.?#]*[^/.?#]$/.test(ref.split("#")[0].split("?")[0]) && existsSync(join(out, ref.split("#")[0].split("?")[0], "index.html"))) fail(`${page}: link without trailing slash ${ref}`);
  }
  // The bundled Smart Expense demo is a separate, self-contained app and is not held to the site's own rules.
  if (!page.startsWith("/demos/") && /\son(click|load|error)="/.test(html)) fail(`${page}: inline event handler`);
}

// 6b. Only the listed pages may be indexed: every other HTML document is a redirect, the 404 page,
// the Search Console verification file or carries noindex. No development address appears anywhere.
const allowed = new Set([...canonicalRoutes.map((r) => join(out, r, "index.html")), ...Object.keys(legacyRedirects).map((r) => join(out, r, "index.html"))]);
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const name = "/" + relative(out, file);
  if (/\b(localhost|127\.0\.0\.1)\b/.test(html.replace(/<script\b[\s\S]*?<\/script>/g, ""))) fail(`${name}: mentions a development address`);
  if (allowed.has(file) || /^\/google[0-9a-f]+\.html$/.test(name)) continue;
  if (!/<meta name="robots" content="[^"]*noindex/.test(html)) fail(`${name}: is not a listed page but can be indexed`);
}
for (const folder of ["404", "_not-found"]) if (has(join(folder, "index.html"))) fail(`/${folder}/ would answer 200 for a missing page`);

// 7. Nothing that should stay private or out of the deployment.
for (const file of walk(out)) {
  const name = relative(out, file);
  if (/\.map$/.test(name)) fail(`source map in export: ${name}`);
  if (/(^|\/)\.env/.test(name)) fail(`environment file in export: ${name}`);
  // An SVG with a repeated attribute on its root is invalid XML and renders as a broken image.
  if (/\.svg$/.test(name) && !name.startsWith("demos/")) {
    const root = readFileSync(file, "utf8").match(/<svg\b[^>]*>/)?.[0];
    if (!root) fail(`${name}: no <svg> root`);
    else {
      const names = [...root.matchAll(/\s([\w:-]+)=/g)].map((m) => m[1]);
      if (new Set(names).size !== names.length) fail(`${name}: repeated attribute on the <svg> root`);
    }
  }
}

if (problems.length) {
  console.error(`check-export: ${problems.length} problem(s)\n` + problems.map((p) => "  ✗ " + p).join("\n"));
  process.exit(1);
}
console.log(`check-export: ${canonicalRoutes.length} pages, ${Object.keys(legacyRedirects).length} redirects, ${cards.size} social cards, ${links} internal references across ${htmlFiles.length} documents — all valid (${indexable ? "production" : "preview"} indexing)`);
