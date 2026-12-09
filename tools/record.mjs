// Development helper: record a page for a few seconds and save evenly spaced frames,
// so an animation can be reviewed over time rather than from one still.
// node tools/record.mjs <url> <outDir> [--w=1366] [--h=768] [--seconds=8] [--frames=12] [--mobile] [--scale=1] [--intro] [--reduce] [--clip=x,y,w,h]
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const [url, out, ...flags] = process.argv.slice(2);
const opt = Object.fromEntries(flags.map((f) => f.replace(/^--/, "").split("=")).map(([k, v]) => [k, v ?? true]));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: Number(opt.w || 1366), height: Number(opt.h || 768) },
  deviceScaleFactor: Number(opt.scale || 1),
  reducedMotion: opt.reduce ? "reduce" : "no-preference",
  isMobile: Boolean(opt.mobile),
  hasTouch: Boolean(opt.mobile),
});
await context.addInitScript(() => localStorage.setItem("j0hnvexcoder-analytics-consent", "denied"));
if (!opt.intro) await context.addInitScript(() => sessionStorage.setItem("j0-intro", "1"));
const page = await context.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
const seconds = Number(opt.seconds || 8);
const frames = Number(opt.frames || 12);
const clip = opt.clip ? Object.fromEntries(String(opt.clip).split(",").map((n, i) => [["x", "y", "width", "height"][i], Number(n)])) : undefined;
const started = Date.now();
await page.goto(url, { waitUntil: opt.intro ? "commit" : "networkidle" });
if (!opt.intro) await page.waitForTimeout(Number(opt.wait || 3200));
for (let n = 0; n < frames; n++) {
  const t = ((Date.now() - started) / 1000).toFixed(2);
  await page.screenshot({ path: `${out}/f${String(n).padStart(2, "0")}.png`, clip });
  console.log(`frame ${n} at ${t}s`);
  await page.waitForTimeout((seconds * 1000) / frames);
}
if (errors.length) console.log("console errors:\n" + errors.slice(0, 8).join("\n"));
await browser.close();
