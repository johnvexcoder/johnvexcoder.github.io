import { test, expect, type BrowserContext, type Page, type Request } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";

/**
 * Production integration test for Google Analytics, against the real site and the real Google tag.
 *
 * Unlike tests/e2e, nothing here is mocked. It sends a handful of real hits to the live GA4 property, so
 * it only runs when LIVE_PRODUCTION=1 is set (`npm run test:live`). Every collection request it lets
 * through is marked as a debug hit (`_dbg=1`), so the session appears in GA4 DebugView and can be told
 * apart from visitors. No form is submitted and no message is sent.
 *
 * A 204 from Google only proves the request was accepted by the collection endpoint. It does not prove
 * the hit reached a particular property's reports: confirm that in DebugView or Realtime.
 */
test.skip(process.env.LIVE_PRODUCTION !== "1", "Sends real analytics hits: run with LIVE_PRODUCTION=1 (npm run test:live).");

const ORIGIN = "https://johnvexcoder.github.io";
const ID = "G-11E1T1HREX";
const GOOGLE = /(^|\.)(googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net)$/;
const isGoogle = (url: string) => GOOGLE.test(new URL(url).hostname);
const isCollect = (url: string) => isGoogle(url) && /\/g\/collect/.test(new URL(url).pathname);

type Hit = { at: number; url: string; tid: string | null; en: string; dl: string | null; dt: string | null; params: Record<string, string>; status: number | null; dbg: boolean; auto: boolean };
type Log = { requests: { at: number; url: string; status: number | null; type: string }[]; hits: Hit[]; console: string[] };

/** GA4 batches events: shared values in the query string, one event per line of the body. */
function parseCollect(request: Request, status: number | null, at: number): Hit[] {
  const url = new URL(request.url());
  const shared = Object.fromEntries(url.searchParams);
  const lines = (request.postData() || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const rows = lines.length ? lines.map((l) => ({ ...shared, ...Object.fromEntries(new URLSearchParams(l)) })) : [shared];
  // `ae=a` marks an event the tag created by itself (Enhanced Measurement), not one the site sent.
  return rows.map((p) => ({ at, url: url.origin + url.pathname, tid: p.tid ?? null, en: p.en ?? "", dl: p.dl ?? null, dt: p.dt ?? null, params: p, status, dbg: p._dbg === "1", auto: p.ae === "a" }));
}

async function record(context: BrowserContext): Promise<Log> {
  const log: Log = { requests: [], hits: [], console: [] };
  const t0 = Date.now();
  // Mark every collection hit from this session as a debug hit, then let it go to Google unchanged otherwise.
  await context.route(
    (url) => isCollect(url.href),
    (route) => {
      const url = new URL(route.request().url());
      url.searchParams.set("_dbg", "1");
      return route.continue({ url: url.href });
    },
  );
  context.on("requestfinished", async (request) => {
    if (!isGoogle(request.url())) return;
    const status = (await request.response())?.status() ?? null;
    const at = Date.now() - t0;
    log.requests.push({ at, url: request.url().slice(0, 220), status, type: request.resourceType() });
    if (isCollect(request.url())) log.hits.push(...parseCollect(request, status, at));
  });
  context.on("requestfailed", (request) => {
    if (isGoogle(request.url())) log.requests.push({ at: Date.now() - t0, url: request.url().slice(0, 220), status: null, type: `FAILED ${request.failure()?.errorText}` });
  });
  context.on("console", (msg) => void (msg.type() === "error" && log.console.push(msg.text().slice(0, 300))));
  await context.addInitScript(() => sessionStorage.setItem("j0-intro", "1"));
  return log;
}

const until = async (check: () => boolean, ms = 20_000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return true;
    await new Promise((r) => setTimeout(r, 250));
  }
  return check();
};
const events = (log: Log, en: string) => log.hits.filter((h) => h.en === en);
/** Page views the site itself sent (automatic history-change views are counted separately). */
const views = (log: Log, path: string) => log.hits.filter((h) => h.en === "page_view" && !h.auto && h.dl === `${ORIGIN}${path}`);

/** Lets a click reach the site's own listeners but stops the browser following it (mail client, new tab). */
const holdNavigation = (page: Page) =>
  page.evaluate(() => window.addEventListener("click", (e) => (e.target as Element | null)?.closest?.("a[href^='mailto:'], a[target='_blank']") && e.preventDefault()));

const save = (name: string, log: Log) => {
  mkdirSync("live-results", { recursive: true });
  writeFileSync(`live-results/${name}.json`, JSON.stringify({ savedAt: new Date().toISOString(), ...log }, null, 2));
};

test("accepting analytics loads the real tag and delivers page views and events to the property", async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const log = await record(context);
  const page = await context.newPage();
  // The evidence file is written even when a step fails.
  test.info().annotations.push({ type: "evidence", description: "live-results/accept-flow.json" });
  const timer = setInterval(() => save("accept-flow", log), 2000);
  try {
  // 1. First visit: nothing from Google before a choice.
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Accept Analytics" })).toBeVisible();
  await page.waitForTimeout(3000);
  expect(log.requests, "no Google request before consent").toHaveLength(0);
  expect(await context.cookies()).toHaveLength(0);

  // 2. Accept: one tag, one page view for the page being read.
  await page.getByRole("button", { name: "Accept Analytics" }).click();
  expect(await until(() => views(log, "/").length > 0), "page_view for / reaches Google").toBe(true);
  const tagLoads = () => log.requests.filter((r) => r.url.includes("googletagmanager.com/gtag/js")).length;
  expect(tagLoads()).toBe(1);

  // 3. Client-side navigation.
  await page.getByRole("navigation", { name: "Footer" }).getByRole("link", { name: "Services", exact: true }).click();
  await expect(page).toHaveURL(`${ORIGIN}/services/`);
  expect(await until(() => views(log, "/services/").length > 0), "page_view for /services/").toBe(true);

  // 7. Service inquiry CTA (client-side navigation to the contact page).
  await page.locator('[data-ev="service_inquiry_click"]').first().click();
  await expect(page).toHaveURL(/\/contact\/$/);
  expect(await until(() => events(log, "service_inquiry_click").length > 0), "service_inquiry_click").toBe(true);
  expect(await until(() => views(log, "/contact/").length > 0), "page_view for /contact/").toBe(true);

  // 6. Email link (the mail client is not opened).
  await holdNavigation(page);
  await page.locator('main [data-ev="contact_email_click"]').first().click();
  expect(await until(() => events(log, "contact_email_click").length > 0), "contact_email_click").toBe(true);

  // 4. Full reload: the tag loads again for the new document and the page is counted once.
  const before = views(log, "/contact/").length;
  await page.reload();
  expect(await until(() => views(log, "/contact/").length > before), "page_view after reload").toBe(true);
  await page.waitForTimeout(3000);
  expect(views(log, "/contact/").length - before, "one page view per reload").toBe(1);

  // 8. Project reference (the external site is not opened).
  await page.goto("/projects/homelab-os/");
  expect(await until(() => views(log, "/projects/homelab-os/").length > 0), "page_view for a project").toBe(true);
  await holdNavigation(page);
  await page.locator('[data-ev="project_reference"]').first().click();
  expect(await until(() => events(log, "project_reference").length > 0), "project_reference").toBe(true);

  // 5. Returning visitor: a new tab in the same profile is measured without asking again.
  const again = await context.newPage();
  await again.goto("/about/");
  await expect(again.locator("aside.consent")).toHaveCount(0);
  expect(await until(() => views(log, "/about/").length > 0), "returning visitor page_view").toBe(true);
  await again.close();

  // 9. Withdraw: the page reloads, Google's cookies go and nothing more is sent.
  await page.getByRole("button", { name: "Privacy Settings" }).click();
  await Promise.all([page.waitForEvent("load"), page.locator("aside.consent").getByRole("button", { name: "Decline Analytics" }).click()]);
  const sentBefore = log.requests.length;
  await page.getByRole("link", { name: "About" }).first().click();
  await page.waitForTimeout(6000);
  const afterWithdrawal = log.requests.slice(sentBefore);
  const cookies = (await context.cookies()).map((c) => c.name).filter((n) => /_ga/.test(n));

  save("accept-flow", log);
  expect(afterWithdrawal, "no Google request after withdrawal").toHaveLength(0);
  expect(cookies, "analytics cookies removed on withdrawal").toHaveLength(0);

  // Every page view the site sent names its page.
  for (const view of log.hits.filter((h) => h.en === "page_view" && !h.auto)) expect(view.dt, `title of ${view.dl}`).toBeTruthy();
  // Enhanced Measurement is a property setting, not code. When its history-change page views are on, every
  // client-side navigation is counted twice. Reported here so the owner can see it; turned off in GA4 Admin.
  const automatic = log.hits.filter((h) => h.en === "page_view" && h.auto).length;
  test.info().annotations.push({ type: "enhanced-measurement", description: automatic ? `${automatic} automatic history-change page_view hit(s): duplicates of the site's own views. Turn off "Page changes based on browser history events" in the web data stream.` : "no automatic page_view hits" });

  // Every hit went to this property's measurement ID and was accepted by the endpoint.
  expect(log.hits.length).toBeGreaterThan(0);
  for (const hit of log.hits) {
    expect(hit.tid).toBe(ID);
    expect(hit.dbg).toBe(true);
    expect(hit.status, `${hit.en} accepted`).toBe(204);
    // No personal data leaves the page: no address, name or form content in any parameter.
    expect(JSON.stringify(hit.params)).not.toMatch(/@|%40|johnangelodejoya/i);
  }
  } finally {
    clearInterval(timer);
    save("accept-flow", log);
    await context.close();
  }
});

test("declining analytics sends nothing to Google at all", async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const log = await record(context);
  const page = await context.newPage();
  await page.goto("/");
  await page.getByRole("button", { name: "Decline Analytics" }).click();
  await page.locator("header").getByRole("link", { name: "Projects", exact: true }).first().click();
  await expect(page).toHaveURL(`${ORIGIN}/projects/`);
  await page.reload();
  await holdNavigation(page);
  await page.locator('[data-ev="project_explore"]').first().click();
  await page.waitForTimeout(6000);
  save("decline-flow", log);
  expect(log.requests).toHaveLength(0);
  expect((await context.cookies()).filter((c) => /_ga/.test(c.name))).toHaveLength(0);
  await context.close();
});
