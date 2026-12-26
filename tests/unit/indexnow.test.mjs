import test from "node:test";
import assert from "node:assert/strict";
import { changedPages, changedUrls, parseSitemap, payload } from "../../scripts/indexnow.mjs";
import { indexNowKey, indexNowKeyFile } from "../../scripts/lib.mjs";

const site = "https://example.github.io";
const sitemap = (pages) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map(([loc, date]) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${date}</lastmod>\n    <image:image><image:loc>${site}/a.webp</image:loc></image:image>\n  </url>`)
    .join("\n")}\n</urlset>\n`;

test("a sitemap is read as address → change date, ignoring image entries", () => {
  const pages = parseSitemap(sitemap([[`${site}/`, "2026-12-09"], [`${site}/a/?x=1&amp;y=2`, "2026-12-27"]]));
  assert.deepEqual([...pages], [[`${site}/`, "2026-12-09"], [`${site}/a/?x=1&y=2`, "2026-12-27"]]);
  assert.equal(parseSitemap("<urlset></urlset>").size, 0);
});

test("only new, re-dated and removed pages are announced", () => {
  const live = new Map([[`${site}/`, "2026-12-09"], [`${site}/services/`, "2026-12-13"], [`${site}/old/`, "2026-12-01"]]);
  const built = new Map([[`${site}/`, "2026-12-09"], [`${site}/services/`, "2026-12-27"], [`${site}/new/`, "2026-12-27"]]);
  assert.deepEqual(changedUrls(live, built, site), [`${site}/new/`, `${site}/old/`, `${site}/services/`]);
});

test("an unchanged deploy announces nothing", () => {
  const pages = new Map([[`${site}/`, "2026-12-09"], [`${site}/about/`, "2026-12-13"]]);
  assert.deepEqual(changedUrls(pages, new Map(pages), site), []);
});

test("addresses on another host are never announced", () => {
  const built = new Map([[`${site}/`, "2026-12-27"], ["https://elsewhere.example/", "2026-12-27"], [`${site}.evil.example/`, "2026-12-27"]]);
  assert.deepEqual(changedUrls(new Map(), built, site), [`${site}/`]);
});

const page = ({ main = "<h1>Donut House</h1><p>A storefront.</p>", title = "Donut House", chunk = "abc123" } = {}) =>
  `<!DOCTYPE html><html><head><title>${title}</title><meta name="description" content="A donut shop demo."><script src="/_next/static/chunks/${chunk}.js"></script></head><body><nav>Home</nav><main>${main}</main></body></html>`;

test("a same-day content change is announced even though no date moved", async () => {
  const live = new Map([[`${site}/`, "2026-12-27"], [`${site}/projects/donut-house/`, "2026-12-27"]]);
  const built = new Map(live);
  const livePages = { [`${site}/`]: page({ title: "Home" }), [`${site}/projects/donut-house/`]: page() };
  const builtPages = { [`${site}/`]: page({ title: "Home" }), [`${site}/projects/donut-house/`]: page({ main: "<h1>Donut House</h1><p>Live three.js donuts.</p>" }) };
  const { changed, unread } = await changedPages(live, built, { readLive: async (loc) => livePages[loc], readBuilt: (loc) => builtPages[loc] });
  assert.equal(unread, 0);
  assert.deepEqual(changedUrls(live, built, site, changed), [`${site}/projects/donut-house/`]);
});

test("build noise outside the page's content is not a change", async () => {
  const pages = new Map([[`${site}/`, "2026-12-27"]]);
  const { changed } = await changedPages(pages, new Map(pages), { readLive: async () => page({ chunk: "old111" }), readBuilt: () => page({ chunk: "new222" }) });
  assert.equal(changed.size, 0);
});

test("a live page that cannot be read falls back to its date", async () => {
  const live = new Map([[`${site}/a/`, "2026-12-20"], [`${site}/b/`, "2026-12-27"], [`${site}/c/`, "2026-12-27"]]);
  const built = new Map([[`${site}/a/`, "2026-12-27"], [`${site}/b/`, "2026-12-27"], [`${site}/c/`, "2026-12-27"]]);
  const readLive = async (loc) => {
    if (loc.endsWith("/a/")) throw new Error("timeout");
    return loc.endsWith("/b/") ? null : page();
  };
  const { changed, unread } = await changedPages(live, built, { readLive, readBuilt: () => page() });
  assert.equal(unread, 2);
  assert.deepEqual([...changed], [`${site}/a/`]);
});

test("new and removed pages are announced without fetching them", async () => {
  const live = new Map([[`${site}/`, "2026-12-27"], [`${site}/old/`, "2026-12-01"]]);
  const built = new Map([[`${site}/`, "2026-12-27"], [`${site}/new/`, "2026-12-27"]]);
  const fetched = [];
  const { changed } = await changedPages(live, built, { readLive: async (loc) => (fetched.push(loc), page()), readBuilt: () => page() });
  assert.deepEqual(fetched, [`${site}/`]);
  assert.deepEqual(changedUrls(live, built, site, changed), [`${site}/new/`, `${site}/old/`]);
});

test("the notice names the host, the key and the key file on that host", () => {
  assert.deepEqual(payload([`${site}/`], site, "abc12345"), { host: "example.github.io", key: "abc12345", keyLocation: `${site}/abc12345.txt`, urlList: [`${site}/`] });
});

test("the key has the form IndexNow accepts and names its own file", () => {
  assert.match(indexNowKey, /^[a-zA-Z0-9-]{8,128}$/);
  assert.equal(indexNowKeyFile, `${indexNowKey}.txt`);
});
