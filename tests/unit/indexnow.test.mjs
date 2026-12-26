import test from "node:test";
import assert from "node:assert/strict";
import { changedUrls, parseSitemap, payload } from "../../scripts/indexnow.mjs";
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

test("the notice names the host, the key and the key file on that host", () => {
  assert.deepEqual(payload([`${site}/`], site, "abc12345"), { host: "example.github.io", key: "abc12345", keyLocation: `${site}/abc12345.txt`, urlList: [`${site}/`] });
});

test("the key has the form IndexNow accepts and names its own file", () => {
  assert.match(indexNowKey, /^[a-zA-Z0-9-]{8,128}$/);
  assert.equal(indexNowKeyFile, `${indexNowKey}.txt`);
});
