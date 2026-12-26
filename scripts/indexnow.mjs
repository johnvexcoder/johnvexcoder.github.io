// Tells IndexNow which pages a deploy added, changed or removed. Bing (which also feeds ChatGPT search and
// Copilot), Yandex, Seznam, Naver and the other engines that share IndexNow notices then recrawl those pages
// within hours instead of waiting for their next sitemap read. Google does not use IndexNow.
//
//   node scripts/indexnow.mjs plan             Compares the built sitemap (out/sitemap.xml) and pages with the ones
//                                              that are live now. In CI the list becomes the step output "urls"
//                                              (JSON).
//   node scripts/indexnow.mjs send [--dry-run] Sends the URLs in INDEXNOW_URLS once the live site serves the
//                                              key file. --dry-run prints the request instead of sending it.
//
// Neither command can fail a deploy. A notice is only a hint, and the sitemap still lists every page, so every
// problem is reported as a warning in the run instead.
import { appendFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { fingerprint, indexable, indexNowKey, indexNowKeyFile, origin, out } from "./lib.mjs";

export const endpoint = "https://api.indexnow.org/indexnow";

const decode = (value) => value.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

/** Every <url> of a sitemap: its address and its <lastmod> ("" when there is none). */
export function parseSitemap(xml) {
  const pages = new Map();
  for (const [, block] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const loc = block.match(/<loc>\s*([^<]+?)\s*<\/loc>/)?.[1];
    if (loc) pages.set(decode(loc), block.match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/)?.[1] ?? "");
  }
  return pages;
}

/** Pages listed in both sitemaps whose <lastmod> differs. */
export const redated = (live, built) => new Set([...built].filter(([loc, date]) => live.has(loc) && live.get(loc) !== date).map(([loc]) => loc));

/**
 * The addresses a deploy should announce: pages that are new, pages listed in both sitemaps that `changed`
 * names (by default, those whose change date moved), and pages that are no longer listed (so the engine
 * recrawls them and finds the redirect or the 404). Only this site's own addresses are kept, sorted, each once.
 */
export function changedUrls(live, built, site = origin, changed = redated(live, built)) {
  const urls = new Set();
  for (const loc of built.keys()) if (!live.has(loc) || changed.has(loc)) urls.add(loc);
  for (const loc of live.keys()) if (!built.has(loc)) urls.add(loc);
  return [...urls].filter((url) => url.startsWith(`${site}/`)).sort();
}

/**
 * Pages listed in both sitemaps whose content differs between the live site and this build. A <lastmod> only
 * names the day, so a second deploy on the same day changes pages without moving any date. Each live page is
 * fingerprinted the way postbuild dates pages (title, description, main text, alt text, structured data), so
 * build noise such as script file names never counts as a change. A live page that cannot be read falls back
 * to its date; `unread` counts those.
 */
export async function changedPages(live, built, { readLive, readBuilt, concurrency = 6 }) {
  const shared = [...built.keys()].filter((loc) => live.has(loc));
  const changed = new Set();
  let unread = 0;
  let next = 0;
  const worker = async () => {
    while (next < shared.length) {
      const loc = shared[next++];
      let html = null;
      try {
        html = await readLive(loc);
      } catch {
        html = null;
      }
      if (typeof html !== "string") {
        unread++;
        if (live.get(loc) !== built.get(loc)) changed.add(loc);
      } else if (fingerprint(html) !== fingerprint(readBuilt(loc))) changed.add(loc);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, shared.length) }, worker));
  return { changed, unread };
}

/** The live HTML of a page, or null when the live site does not serve it. */
async function fetchPage(loc) {
  const response = await fetch(loc, { cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(15_000) });
  return response.ok ? response.text() : null;
}

/** The built HTML of one of this site's addresses. */
const builtPage = (loc) => readFileSync(join(out, new URL(loc).pathname, "index.html"), "utf8");

/** The request body IndexNow expects: the host without its scheme, the key, and where the key file is. */
export const payload = (urls, site = origin, key = indexNowKey) => ({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList: urls });

/** What each refusal means, as IndexNow documents it. */
export const refusals = {
  400: "the request was malformed",
  403: "the key file was not found or did not match the key",
  422: "a URL does not belong to the host, or the key does not match the key file",
  429: "too many requests; IndexNow suspects spam",
};

const warn = (message) => console.log(process.env.GITHUB_ACTIONS ? `::warning title=IndexNow::${message}` : `warning: ${message}`);
const summarise = (lines) => process.env.GITHUB_STEP_SUMMARY && appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function plan() {
  let urls = [];
  if (!indexable) console.log("indexnow: preview build, no notice");
  else {
    const built = parseSitemap(readFileSync(join(out, "sitemap.xml"), "utf8"));
    try {
      const response = await fetch(`${origin}/sitemap.xml`, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const live = parseSitemap(await response.text());
      if (!live.size) throw new Error("it lists no pages");
      const { changed, unread } = await changedPages(live, built, { readLive: fetchPage, readBuilt: builtPage });
      if (unread) warn(`${unread} live page(s) could not be read, so their sitemap dates were compared instead.`);
      urls = changedUrls(live, built, origin, changed);
    } catch (error) {
      // Without the live sitemap there is no way to tell what changed, and announcing every page on every
      // deploy would be the kind of repetition IndexNow treats as spam. The sitemap still covers this deploy.
      warn(`Could not read the live sitemap (${error.message}), so no change notice will be sent for this deploy.`);
    }
  }
  console.log(`indexnow: ${urls.length} page(s) to announce${urls.map((url) => `\n  ${url}`).join("")}`);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `urls=${JSON.stringify(urls)}\n`);
}

async function send(dryRun) {
  let urls;
  try {
    urls = JSON.parse(process.env.INDEXNOW_URLS || "[]");
  } catch {
    urls = null;
  }
  if (!Array.isArray(urls) || urls.some((url) => typeof url !== "string" || !url.startsWith(`${origin}/`))) return warn("INDEXNOW_URLS is not a list of this site's addresses; nothing was sent.");
  if (!urls.length) return console.log("indexnow: nothing changed, nothing to send");
  const body = payload(urls);
  if (dryRun) return console.log(`indexnow (dry run): POST ${endpoint}\n${JSON.stringify(body, null, 2)}`);

  // The engine fetches the key file before it accepts the notice, so wait until the new deploy serves it.
  const keyUrl = `${origin}/${indexNowKeyFile}`;
  let served = false;
  for (let attempt = 1; attempt <= 6 && !served; attempt++) {
    try {
      const response = await fetch(keyUrl, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
      served = response.ok && (await response.text()).trim() === indexNowKey;
    } catch {
      served = false;
    }
    if (!served && attempt < 6) await sleep(10_000);
  }
  if (!served) return warn(`${keyUrl} does not serve the key, so nothing was sent. The sitemap still lists every page.`);

  let response;
  try {
    response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify(body), signal: AbortSignal.timeout(20_000) });
  } catch (error) {
    return warn(`IndexNow could not be reached (${error.message}); nothing was sent.`);
  }
  if (response.status === 200 || response.status === 202) {
    const state = response.status === 200 ? "accepted" : "received; the key is being checked";
    console.log(`indexnow: ${urls.length} page(s) ${state} (HTTP ${response.status})`);
    summarise([`### IndexNow`, `${urls.length} page(s) ${state} (HTTP ${response.status}):`, "", ...urls.map((url) => `- ${url}`)]);
  } else warn(`IndexNow answered HTTP ${response.status}: ${refusals[response.status] ?? "unexpected answer"}. Nothing else is affected.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command] = process.argv.slice(2);
  if (command === "plan") await plan();
  else if (command === "send") await send(process.argv.includes("--dry-run"));
  else {
    console.error("usage: node scripts/indexnow.mjs plan | send [--dry-run]");
    process.exit(2);
  }
}
