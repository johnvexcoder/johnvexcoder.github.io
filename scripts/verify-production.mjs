// Post-deployment assertions against the live GitHub Pages origin.
// Usage: node scripts/verify-production.mjs [--commit <sha>]
// Read-only public HTTP checks; it cannot prove Google indexing.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { parse } from "parse5";
import { confirmedSiteOrigin } from "../lib/seo-policy.ts";

const origin = confirmedSiteOrigin;
const commitFlag = process.argv.indexOf("--commit");
const expectedCommit =
  commitFlag > -1 ? process.argv[commitFlag + 1] : undefined;
const attrs = (node) =>
  Object.fromEntries((node.attrs || []).map((a) => [a.name, a.value]));
function* walk(node) {
  yield node;
  for (const c of node.childNodes || []) yield* walk(c);
}
async function get(path) {
  const response = await fetch(new URL(path, origin), {
    redirect: "manual",
    headers: { "cache-control": "no-cache" },
    signal: AbortSignal.timeout(30000),
  });
  return {
    status: response.status,
    type: response.headers.get("content-type") || "",
    body: await response.text(),
  };
}
const failures = [];
const check = (ok, message) => {
  if (!ok) failures.push(message);
};

const sitemap = await get("/sitemap.xml");
check(sitemap.status === 200, `sitemap.xml status ${sitemap.status}`);
check(/xml/.test(sitemap.type), `sitemap.xml content-type ${sitemap.type}`);
check(sitemap.body.startsWith("<?xml"), "sitemap.xml is not an XML document");
check(
  sitemap.body.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'),
  "sitemap.xml lacks the sitemap namespace",
);
const urls = [
  ...sitemap.body.matchAll(/(?<!image:)<loc>([^<]+)<\/loc>/g),
].map((m) => m[1]);
check(urls.length > 0, "sitemap.xml has no URLs");
check(new Set(urls).size === urls.length, "sitemap.xml has duplicate URLs");

// The live sitemap must equal the locally validated export when one exists.
const local = await fs.readFile("out/sitemap.xml", "utf8").catch(() => null);
if (local && !expectedCommit) {
  const localUrls = [
    ...local.matchAll(/(?<!image:)<loc>([^<]+)<\/loc>/g),
  ].map((m) => m[1]);
  check(
    JSON.stringify(localUrls) === JSON.stringify(urls),
    "live sitemap differs from out/sitemap.xml (stale deployment?)",
  );
}

const robots = await get("/robots.txt");
check(robots.status === 200, `robots.txt status ${robots.status}`);
check(/text\/plain/.test(robots.type), `robots.txt content-type ${robots.type}`);
check(/^User-Agent: \*$/im.test(robots.body), "robots.txt lacks User-Agent: *");
check(!/^Disallow:\s*\/\s*$/im.test(robots.body), "robots.txt blocks /");
check(
  robots.body.includes(`Sitemap: ${origin}/sitemap.xml`),
  "robots.txt lacks the absolute sitemap directive",
);

let buildIdSeen = !expectedCommit;
for (let i = 0; i < urls.length; i += 6) {
  await Promise.all(
    urls.slice(i, i + 6).map(async (url) => {
      const page = await get(new URL(url).pathname);
      check(page.status === 200, `${url} status ${page.status}`);
      check(/text\/html/.test(page.type), `${url} content-type ${page.type}`);
      const nodes = [...walk(parse(page.body))];
      const canonical = nodes
        .filter((n) => n.tagName === "link" && attrs(n).rel === "canonical")
        .map((n) => attrs(n).href);
      check(
        canonical.length === 1 && canonical[0] === url,
        `${url} canonical ${canonical.join(", ") || "missing"}`,
      );
      const robotsMeta = nodes
        .filter((n) => n.tagName === "meta" && attrs(n).name === "robots")
        .map((n) => attrs(n).content || "");
      check(
        !robotsMeta.some((v) => v.includes("noindex")),
        `${url} is noindex`,
      );
      check(
        nodes.filter((n) => n.tagName === "h1").length === 1,
        `${url} must have exactly one h1`,
      );
      if (expectedCommit && page.body.includes(expectedCommit))
        buildIdSeen = true;
    }),
  );
}
check(
  buildIdSeen,
  `no page references build ${expectedCommit} (deployment not live yet?)`,
);

const missing = await get("/__verify-production-missing__/");
check(missing.status === 404, `unknown route returned ${missing.status}`);

if (failures.length) {
  console.error(`Production verification FAILED (${failures.length}):`);
  for (const f of failures) console.error(" -", f);
  process.exit(1);
}
assert.ok(true);
console.log(
  `Production verified: ${urls.length} sitemap URLs return 200 with self-canonicals and no noindex; robots.txt and sitemap.xml valid${expectedCommit ? `; build ${expectedCommit.slice(0, 7)} is live` : ""}.`,
);
