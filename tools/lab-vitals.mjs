// Lab page-load measurements against the local static export, in the style of a mobile Lighthouse run:
// 4× CPU slowdown and a slow-4G network (1.6 Mbps down, 750 kbps up, 150 ms latency). Not field data.
import { chromium, devices } from "playwright";
const base = process.argv[2] || "http://127.0.0.1:4173";
const pages = ["/", "/about/", "/services/", "/services/business-websites/", "/projects/", "/projects/homelab-os/", "/contact/"];
const browser = await chromium.launch();
for (const mode of ["mobile", "desktop"]) {
  for (const path of pages) {
    const context = await browser.newContext(mode === "mobile" ? devices["Pixel 7"] : { viewport: { width: 1366, height: 768 } });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    if (mode === "mobile") {
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    }
    await page.addInitScript(() => {
      window.__v = { lcp: 0, cls: 0, tbt: 0, bytes: 0 };
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__v.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__v.cls += e.value))).observe({ type: "layout-shift", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__v.tbt += Math.max(0, e.duration - 50)))).observe({ type: "longtask", buffered: true });
    });
    await page.goto(base + path, { waitUntil: "load" });
    await page.waitForTimeout(4000);
    const v = await page.evaluate(() => ({ ...window.__v, fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0, kb: Math.round(performance.getEntriesByType("resource").reduce((n, r) => n + (r.transferSize || 0), 0) / 1024) }));
    console.log(`${mode}\t${path}\tFCP ${(v.fcp / 1000).toFixed(2)}s\tLCP ${(v.lcp / 1000).toFixed(2)}s\tCLS ${v.cls.toFixed(3)}\tTBT ${Math.round(v.tbt)}ms\ttransfer ${v.kb}KB`);
    await context.close();
  }
}
await browser.close();
