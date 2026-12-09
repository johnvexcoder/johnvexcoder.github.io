// Development helper: capture a page with Playwright.
// node tools/shot.mjs <url> <out.png> [--w=1366] [--h=800] [--full] [--y=0] [--wait=1500] [--reduce] [--scale=1] [--clip=x,y,w,h] [--browser=chromium]
import { chromium, firefox, webkit } from "@playwright/test";

const [url, out, ...flags] = process.argv.slice(2);
const opt = Object.fromEntries(flags.map((f) => f.replace(/^--/, "").split("=")).map(([k, v]) => [k, v ?? true]));
const engines = { chromium, firefox, webkit };
const browser = await engines[opt.browser || "chromium"].launch();
const context = await browser.newContext({
  viewport: { width: Number(opt.w || 1366), height: Number(opt.h || 800) },
  deviceScaleFactor: Number(opt.scale || 1),
  reducedMotion: opt.reduce ? "reduce" : "no-preference",
  isMobile: Boolean(opt.mobile),
  hasTouch: Boolean(opt.mobile),
});
const page = await context.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
if (opt.consent) await context.addInitScript((v) => localStorage.setItem("j0hnvexcoder-analytics-consent", v), opt.consent);
if (opt.nointro) await context.addInitScript(() => sessionStorage.setItem("j0-intro", "1"));
await page.goto(url, { waitUntil: "networkidle" });
await page.waitForTimeout(Number(opt.wait || 1500));
if (opt.full) {
  // Walk the page once so scroll-triggered content has entered, then return to the top.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
}
if (opt.y) {
  await page.evaluate((v) => window.scrollTo(0, v), Number(opt.y));
  await page.waitForTimeout(1200);
}
const clip = opt.clip ? Object.fromEntries(String(opt.clip).split(",").map((n, i) => [["x", "y", "width", "height"][i], Number(n)])) : undefined;
await page.screenshot({ path: out, fullPage: Boolean(opt.full), clip });
if (errors.length) console.log("console errors:\n" + errors.slice(0, 8).join("\n"));
console.log("saved", out);
await browser.close();
