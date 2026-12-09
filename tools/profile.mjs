// Development helper: measure how the page animates over a few seconds.
// Reports frame pacing (requestAnimationFrame intervals), long tasks and main-thread cost per second
// from the DevTools protocol, optionally with CPU throttling.
// node tools/profile.mjs <url> [--w=1366] [--h=768] [--scale=1] [--mobile] [--cpu=1] [--seconds=8] [--y=0] [--reduce] [--gpu] [--css=<rules injected for an experiment>]
import { chromium } from "@playwright/test";

const [url, ...flags] = process.argv.slice(2);
const opt = Object.fromEntries(flags.map((f) => f.replace(/^--/, "").split("=")).map(([k, v]) => [k, v ?? true]));
const seconds = Number(opt.seconds || 8);
// --gpu asks Chromium for hardware rendering; the report states which renderer was really used.
const browser = await chromium.launch({ args: opt.gpu ? ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=gl", "--enable-zero-copy"] : [] });
const context = await browser.newContext({
  viewport: { width: Number(opt.w || 1366), height: Number(opt.h || 768) },
  deviceScaleFactor: Number(opt.scale || 1),
  isMobile: Boolean(opt.mobile),
  hasTouch: Boolean(opt.mobile),
  reducedMotion: opt.reduce ? "reduce" : "no-preference",
});
await context.addInitScript(() => {
  localStorage.setItem("j0hnvexcoder-analytics-consent", "denied");
  sessionStorage.setItem("j0-intro", "1");
});
const page = await context.newPage();
const cdp = await context.newCDPSession(page);
await page.goto(url, { waitUntil: "networkidle" });
if (opt.css) await page.addStyleTag({ content: String(opt.css) });
await page.waitForTimeout(3500); // let the scene finish drawing so the loops are running
if (opt.y) await page.evaluate((y) => window.scrollTo(0, y), Number(opt.y));
await cdp.send("Performance.enable");
if (Number(opt.cpu || 1) > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(opt.cpu) });
const metrics = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
const before = await metrics();
const frames = await page.evaluate(
  (ms) =>
    new Promise((resolve) => {
      const gaps = [];
      let long = 0;
      new PerformanceObserver((list) => (long += list.getEntries().length)).observe({ entryTypes: ["longtask"] });
      let last = performance.now();
      const end = last + ms;
      const tick = (now) => {
        gaps.push(now - last);
        last = now;
        if (now < end) requestAnimationFrame(tick);
        else {
          const gl = document.createElement("canvas").getContext("webgl");
          const info = gl && gl.getExtension("WEBGL_debug_renderer_info");
          resolve({ gaps, long, running: document.getAnimations().filter((a) => a.playState === "running").length, renderer: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "unknown" });
        }
      };
      requestAnimationFrame(tick);
    }),
  seconds * 1000,
);
const after = await metrics();
const gaps = frames.gaps.slice(1).sort((a, b) => a - b);
const pick = (p) => gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * p))];
const per = (key) => (((after[key] - before[key]) / seconds) * 1000).toFixed(1);
console.log(
  JSON.stringify({
    view: `${opt.w || 1366}x${opt.h || 768}@${opt.scale || 1}${opt.mobile ? " mobile" : ""}`,
    cpuThrottle: Number(opt.cpu || 1),
    renderer: frames.renderer,
    runningAnimations: frames.running,
    fps: Number((gaps.length / seconds).toFixed(1)),
    frameMs: { median: Number(pick(0.5).toFixed(1)), p95: Number(pick(0.95).toFixed(1)), p99: Number(pick(0.99).toFixed(1)), worst: Number(gaps.at(-1).toFixed(1)) },
    over25ms: gaps.filter((g) => g > 25).length,
    over50ms: gaps.filter((g) => g > 50).length,
    longTasks: frames.long,
    mainThreadMsPerSecond: { script: per("ScriptDuration"), style: per("RecalcStyleDuration"), layout: per("LayoutDuration"), task: per("TaskDuration") },
    layoutsPerSecond: Number(((after.LayoutCount - before.LayoutCount) / seconds).toFixed(1)),
    styleRecalcsPerSecond: Number(((after.RecalcStyleCount - before.RecalcStyleCount) / seconds).toFixed(1)),
  }),
);
await browser.close();
