import { test, expect } from "./fixtures";

const pageTypes = ["/", "/about/", "/services/", "/services/business-websites/", "/projects/", "/projects/smart-expense/", "/contact/", "/privacy-policy/", "/terms-and-conditions/"];

test("every page in the sitemap loads with its own title, description, canonical address and one main heading", async ({ page, request, baseURL }, info) => {
  test.skip(info.project.name !== "chromium", "The full crawl runs once; page types are checked in every browser below.");
  test.setTimeout(180_000);
  const xml = await (await request.get("/sitemap.xml")).text();
  const paths = [...xml.matchAll(/<loc>https:\/\/johnvexcoder\.github\.io([^<]*)<\/loc>/g)].map((match) => match[1]);
  expect(paths.length).toBe(42);

  const problems: string[] = [];
  page.on("console", (message) => message.type() === "error" && problems.push(`${page.url()} console: ${message.text()}`));
  page.on("pageerror", (error) => problems.push(`${page.url()} error: ${error.message}`));
  page.on("response", (response) => response.url().startsWith(baseURL!) && response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));

  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  for (const path of paths) {
    const response = await page.goto(path, { waitUntil: "load" });
    expect(response?.status(), path).toBe(200);
    const seo = await page.evaluate(() => ({
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "",
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "",
      robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "",
      h1: document.querySelectorAll("h1").length,
      lang: document.documentElement.lang,
      ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute("content") ?? "",
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    expect(seo.h1, `${path}: one h1`).toBe(1);
    expect(seo.canonical, path).toBe(`https://johnvexcoder.github.io${path}`);
    expect(seo.title.length, `${path}: title`).toBeGreaterThan(10);
    expect(seo.description.length, `${path}: description`).toBeGreaterThan(50);
    expect(seo.robots, path).not.toContain("noindex");
    expect(seo.lang).toBe("en-PH");
    expect(seo.ogImage, path).toMatch(/^https:\/\/johnvexcoder\.github\.io\/og\/.+\.jpg$/);
    expect(seo.overflow, `${path}: no sideways scrolling`).toBeLessThanOrEqual(0);
    expect(titles.has(seo.title), `${path} shares its title with ${titles.get(seo.title)}`).toBe(false);
    expect(descriptions.has(seo.description), `${path} shares its description with ${descriptions.get(seo.description)}`).toBe(false);
    titles.set(seo.title, path);
    descriptions.set(seo.description, path);
  }
  expect(problems).toEqual([]);
});

for (const path of pageTypes) {
  test(`${path} renders without errors or sideways scrolling`, async ({ page, external }) => {
    const errors: string[] = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.locator("footer")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
    // Nothing on a page reaches another host until the visitor acts (a form, a consent choice, an outbound link).
    expect(external).toEqual([]);
  });
}

test("narrow phones (320 px) never scroll sideways", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  await page.setViewportSize({ width: 320, height: 568 });
  for (const path of pageTypes) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), path).toBeLessThanOrEqual(0);
  }
});

test("an unknown address returns the 404 page with a real 404 status", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist/");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toBeVisible();
  const robots = await page.locator('meta[name="robots"]').evaluateAll((tags) => tags.map((tag) => tag.getAttribute("content") ?? ""));
  expect(robots.length).toBeGreaterThan(0);
  for (const value of robots) expect(value).toContain("noindex");
  await expect(page.getByRole("main").getByRole("link").first()).toBeVisible();
});

test("retired addresses hand over to the matching /projects/ page", async ({ request }) => {
  for (const [from, to] of [["/work/", "/projects/"], ["/work/smart-expense/", "/projects/smart-expense/"], ["/demos/smart-expense/", "/projects/smart-expense/"]]) {
    const response = await request.get(from);
    expect(response.status()).toBe(200);
    const html = await response.text();
    const target = `https://johnvexcoder.github.io${to}`;
    expect(html).toContain(`<link rel="canonical" href="${target}">`);
    expect(html).toContain(`<meta http-equiv="refresh" content="0; url=${target}">`);
    expect(html).toContain(`<a href="${target}">`);
  }
});

test("robots.txt, the sitemap and llms.txt are served", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Sitemap: https:\/\/johnvexcoder\.github\.io\/sitemap\.xml/);
  // Everyone is allowed by default; search crawlers are never named in a blocking group; training-only crawlers are.
  expect(robots).toMatch(/^User-Agent: \*\nAllow: \/$/m);
  const blocking = robots.split(/\n\n/).find((group) => /^Disallow: \/$/m.test(group)) ?? "";
  for (const agent of ["Googlebot", "bingbot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Claude-SearchBot", "Claude-User", "Google-Extended"]) expect(blocking).not.toContain(agent);
  for (const agent of ["GPTBot", "ClaudeBot", "CCBot"]) expect(blocking).toContain(`User-Agent: ${agent}`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("/work/");
  expect(sitemap).not.toContain("/404");
  expect(sitemap).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
  expect(sitemap.match(/<lastmod>\d{4}-\d\d-\d\d<\/lastmod>/g)?.length).toBe(sitemap.match(/<url>/g)?.length);
  expect((await request.get("/llms.txt")).status()).toBe(200);
  expect((await request.get("/favicon.ico")).status()).toBe(200);
});
