// Runs after `next build`. Adds what a static GitHub Pages export needs beyond Next's own output:
// redirect documents for the retired /work/ URLs, the sitemap and the .nojekyll marker.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { canonicalRoutes, escapeHtml, fingerprint, indexable, indexNowKey, indexNowKeyFile, lastmodFile, legacyRedirects, origin, out, pageImages, projects, siteToday } from "./lib.mjs";

if (!existsSync(out)) {
  console.error("postbuild: out/ not found. Did the build fail?");
  process.exit(1);
}

// GitHub Pages cannot send HTTP redirects. Each retired URL becomes a small static document that
// refreshes to its replacement immediately, names it as canonical and offers a plain link.
const names = { "/work/": "Projects", "/projects/starbucks-login/": "Aurora Coffee", "/demos/smart-expense/": "Smart Expense Visualizer", ...Object.fromEntries(projects.map((p) => [`/work/${p.id}/`, p.name])) };
for (const [from, to] of Object.entries(legacyRedirects)) {
  const target = origin + to;
  const label = escapeHtml(names[from]);
  const html = `<!doctype html>
<html lang="en-PH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${label} has moved — J0hnvexcoder</title>
<link rel="canonical" href="${target}">
<meta http-equiv="refresh" content="0; url=${target}">
<link rel="icon" href="/favicon.ico" sizes="any">
<style>html{background:#080c14;color:#e6ecf5;font:16px/1.6 system-ui,sans-serif}body{max-width:34rem;margin:18vh auto;padding:0 1.5rem}a{color:#ffb454}</style>
</head>
<body>
<h1>This page has moved</h1>
<p>${label} is now at <a href="${target}">${target}</a>.</p>
</body>
</html>
`;
  const file = join(out, from, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// The sitemap is written from the pages that were actually built, so it cannot drift from them.
// <lastmod> is the day a page's own content last changed: each page's fingerprint is compared with the one
// recorded in content/lastmod.json, and only pages that differ get today's date. Rebuilding without changing
// a page leaves its date alone. A preview build publishes no URLs.
const recorded = existsSync(lastmodFile) ? JSON.parse(readFileSync(lastmodFile, "utf8")) : {};
const today = siteToday();
const next = {};
const entries = [];
const urls = [];
let changed = 0;
for (const route of canonicalRoutes) {
  const file = join(out, route, "index.html");
  if (!existsSync(file)) continue; // the export check reports the missing page
  const html = readFileSync(file, "utf8");
  const hash = fingerprint(html);
  const kept = recorded[route]?.hash === hash;
  if (!kept) changed++;
  next[route] = { hash, date: kept ? recorded[route].date : today };
  const images = pageImages(html).map((src) => `\n    <image:image><image:loc>${escapeHtml(origin + src)}</image:loc></image:image>`);
  urls.push(origin + route);
  entries.push(`  <url>\n    <loc>${escapeHtml(origin + route)}</loc>\n    <lastmod>${next[route].date}</lastmod>${images.join("")}\n  </url>`);
}
const stale = changed > 0 || Object.keys(recorded).length !== Object.keys(next).length;
// The record is only rewritten on a developer's machine. In CI a stale record fails the export check instead,
// so a date can never be published that is not also committed.
if (stale && indexable && !process.env.CI) writeFileSync(lastmodFile, JSON.stringify(next, null, 2) + "\n");
writeFileSync(
  join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${indexable ? entries.join("\n") : ""}\n</urlset>\n`,
);

// The same URLs as a plain-text sitemap (one absolute URL per line, UTF-8), a format Google also accepts.
// It is a diagnostic companion for Search Console, not a second source: submitting it beside sitemap.xml
// separates "Google cannot fetch this host" from "Google cannot process this XML file". robots.txt keeps
// naming only sitemap.xml. A preview build writes no sitemap.txt.
rmSync(join(out, "sitemap.txt"), { force: true });
if (indexable) writeFileSync(join(out, "sitemap.txt"), urls.join("\n") + "\n");

// Next also writes the not-found page as two ordinary folders. On a static host they would answer 200 and
// read as "soft 404" pages; only 404.html, which GitHub Pages serves with a real 404 status, is kept.
for (const folder of ["404", "_not-found"]) rmSync(join(out, folder), { recursive: true, force: true });

// The IndexNow key file (see scripts/indexnow.mjs). Only an indexable build publishes it: a preview host
// must not be able to send change notices for the production site.
rmSync(join(out, indexNowKeyFile), { force: true });
if (indexable) writeFileSync(join(out, indexNowKeyFile), indexNowKey);

writeFileSync(join(out, ".nojekyll"), "");
console.log(`postbuild: ${Object.keys(legacyRedirects).length} redirect documents, sitemap with ${indexable ? entries.length : 0} URLs (${changed} changed since the last record), sitemap.txt, IndexNow key file, .nojekyll`);
