// Renders the 1200×630 social cards into public/og/ from the site's own artwork: real project
// screenshots, the project diagrams and service scenes exactly as the pages draw them, and the
// owner's photographs. Nothing is invented for a card.
// Run after a build (`npm run build && npm run og && npm run build`): the diagrams and scenes are
// captured from the exported pages, then the cards are committed as ordinary static assets.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { startServer } from "./serve.mjs";
import { escapeHtml, out, projects, root, services } from "./lib.mjs";

if (!existsSync(out)) {
  console.error("build-og: out/ not found. Run `npm run build` first.");
  process.exit(1);
}
const only = process.argv.slice(2);
const brand = JSON.parse(readFileSync(join(root, "lib/brand-mark.json"), "utf8"));
const media = JSON.parse(readFileSync(join(root, "content/generated/media.json"), "utf8")).images;
const target = join(root, "public/og");
mkdirSync(target, { recursive: true });

const port = 4319;
const base = `http://127.0.0.1:${port}`;
const server = await startServer(port);
const browser = await chromium.launch();
const captureContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" });
await captureContext.addInitScript(() => localStorage.setItem("j0hnvexcoder-analytics-consent", "denied"));
const cardContext = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

/** A still of an element exactly as the exported page renders it with motion reduced. */
async function capture(path, selector) {
  const page = await captureContext.newPage();
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const png = await page.locator(selector).first().screenshot({ type: "png" });
  await page.close();
  return `data:image/png;base64,${png.toString("base64")}`;
}
const image = (key, max = 1440) => {
  const all = media[key].variants.filter((v) => v.format === "webp");
  return (all.filter((v) => v.width <= max).at(-1) ?? all[0]).src;
};
const kindOf = (p) => (p.classification === "Client work" ? "Client work" : p.classification === "Unofficial concept" ? "Unofficial concept" : p.openSource ? "Open source" : p.status === "demo" ? "Concept demo" : "Personal project");

const css = `
@font-face{font-family:Sora;src:url(/media/fonts/sora.woff2) format("woff2");font-weight:100 800}
@font-face{font-family:"Instrument Sans";src:url(/media/fonts/instrument-sans.woff2) format("woff2");font-weight:400 700}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;background:#080c14;color:#e6ecf5;font-family:"Instrument Sans",sans-serif;position:relative}
.grid{position:absolute;inset:0;background:linear-gradient(rgba(118,183,255,.09) 1px,transparent 1px) 0 0/100% 48px,linear-gradient(90deg,rgba(118,183,255,.09) 1px,transparent 1px) 0 0/48px 100%;-webkit-mask-image:radial-gradient(ellipse 70% 90% at 78% 40%,#000,transparent 78%)}
.glow{position:absolute;right:-120px;top:-80px;width:760px;height:760px;background:radial-gradient(closest-side,rgba(118,183,255,.2),transparent)}
.copy{position:absolute;left:64px;top:56px;bottom:56px;width:540px;display:flex;flex-direction:column}
.copy--wide{width:820px}
.brand{display:flex;align-items:center;gap:14px;height:44px;font-family:Sora;font-weight:600;font-size:26px;letter-spacing:-.02em}
.brand svg{display:block;width:50px;overflow:visible}
.brand b{font-weight:600}.brand b span{color:#76b7ff}
.kicker{margin-top:auto;color:#76b7ff;font-size:24px;font-weight:500}
h1{margin-top:14px;font-family:Sora;font-weight:600;letter-spacing:-.035em;line-height:1.04;text-wrap:balance}
.sub{margin-top:20px;color:#aab6c8;font-size:24px;line-height:1.4;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
.url{margin-top:auto;display:flex;align-items:center;gap:14px;color:#8fa0b8;font-size:21px}
.url::before{content:"";width:34px;height:4px;border-radius:2px;background:#ffb454}
.frame{position:absolute;right:56px;top:76px;width:500px;height:478px;border:1.5px solid rgba(118,183,255,.34);border-radius:18px;overflow:hidden;background:#0a111c;box-shadow:0 40px 90px -30px #000}
.frame__bar{height:34px;display:flex;align-items:center;gap:7px;padding:0 14px;border-bottom:1px solid rgba(118,183,255,.16);background:#0c1522}
.frame__bar i{width:9px;height:9px;border-radius:50%;background:#24364f}
.frame__view{position:absolute;inset:34px 0 0 0;display:grid;place-items:center}
.frame__view img{width:100%;height:100%;object-fit:cover;object-position:top center}
.frame__view--fit{padding:18px;background:linear-gradient(rgba(118,183,255,.1) 1px,transparent 1px) 0 0/100% 28px,linear-gradient(90deg,rgba(118,183,255,.1) 1px,transparent 1px) 0 0/28px 100%,#0a111c}
.frame__view--fit img{object-fit:contain;object-position:center}
.frame--plain .frame__view{inset:0}
.person{position:absolute;right:70px;bottom:0;height:604px}
.ring{position:absolute;right:20px;top:60px;width:560px;height:560px;border:1.5px solid rgba(118,183,255,.3);border-radius:50%}
.ring::after{content:"";position:absolute;inset:34px;border:1px dashed rgba(118,183,255,.3);border-radius:50%}
.stack{position:absolute;right:56px;top:70px;width:500px;height:490px}
.stack .frame{width:360px;height:250px;top:auto;right:auto}
.stack .frame:nth-child(1){left:0;top:0}.stack .frame:nth-child(2){right:0;top:120px}.stack .frame:nth-child(3){left:40px;bottom:0}
.traces{position:absolute;right:0;top:0;width:520px;height:630px;fill:none;stroke:rgba(118,183,255,.4);stroke-width:1.5}
.traces .hot{stroke:#76b7ff;stroke-width:3;stroke-linecap:round}
.traces circle{fill:#76b7ff;stroke:none}
`;

const size = (title) => (title.length <= 16 ? 78 : title.length <= 26 ? 66 : title.length <= 38 ? 56 : title.length <= 52 ? 48 : 42);
const frame = (inner, cls = "") => `<div class="frame ${cls}"><div class="frame__bar"><i></i><i></i><i></i></div>${inner}</div>`;
const shot = (src, fit) => `<div class="frame__view${fit ? " frame__view--fit" : ""}"><img src="${src}" alt=""></div>`;
const logo = `<svg viewBox="${brand.viewBox}"><path fill="#e6ecf5" d="${brand.brackets}"/><path fill="none" stroke="#76b7ff" stroke-width="${brand.width}" stroke-linecap="round" d="${brand.slash}"/></svg>`;
const traces = `<svg class="traces" viewBox="0 0 520 630"><path d="M520 120H360l-40 40H180"/><path d="M520 330H400l-46 46H250v90"/><path d="M520 520H420l-36-36H300"/><path class="hot" d="M360 120l-40 40H250"/><circle cx="180" cy="160" r="6"/><circle cx="250" cy="466" r="6"/><circle cx="300" cy="484" r="6"/></svg>`;

function page({ kicker, title, sub, path, visual, wide }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${css}</style></head><body>
<div class="glow"></div><div class="grid"></div>${visual}
<div class="copy${wide ? " copy--wide" : ""}">
<div class="brand">${logo}<b>J<span>0</span>hnvexcoder</b></div>
<p class="kicker">${escapeHtml(kicker)}</p>
<h1 style="font-size:${size(title)}px">${escapeHtml(title)}</h1>
${sub ? `<p class="sub">${escapeHtml(sub)}</p>` : ""}
<p class="url">johnvexcoder.github.io${path}</p>
</div></body></html>`;
}

const cards = [
  { slug: "default", kicker: "John Angelo De Joya", title: "Freelance full-stack web developer", sub: "Websites, applications and the Linux systems they run on. Bulacan, Philippines.", path: "", visual: () => traces, wide: true },
  { slug: "home", kicker: "Freelance full-stack web developer", title: "From interface to infrastructure.", sub: "John Angelo De Joya. Bulacan, Philippines.", path: "", visual: () => `<div class="ring"></div><img class="person" src="${image("person/portrait", 960)}" alt="">` },
  { slug: "about", kicker: "About John Angelo De Joya", title: "Curiosity, put into practice.", sub: "Developer, systems builder, always learning.", path: "/about/", visual: () => frame(shot(image("person/desk", 1280)), "frame--plain").replace('<div class="frame__bar"><i></i><i></i><i></i></div>', "") },
  { slug: "services", kicker: "Web development services", title: "Websites, applications and the systems behind them.", sub: "", path: "/services/", visual: async () => frame(shot(await capture("/services/", ".svc-scene svg"), true)) },
  {
    slug: "projects",
    kicker: `${projects.length} projects with case studies`,
    title: "Built, shipped and documented.",
    sub: "Client work, open source and labelled concept builds.",
    path: "/projects/",
    visual: () => `<div class="stack">${["projects/jenica-portfolio", "projects/atlas-enterprise", "projects/taitechmarine"].map((key) => frame(shot(image(key, 960)))).join("")}</div>`,
  },
  { slug: "contact", kicker: "Contact", title: "Tell me about the project.", sub: "Choose a service, describe what you need, and I will reply by email.", path: "/contact/", visual: () => traces, wide: true },
  ...services.map((s) => ({ slug: `service-${s.id}`, kicker: "Service", title: s.name, sub: "", path: `/services/${s.id}/`, visual: async () => frame(shot(await capture(`/services/${s.id}/`, ".svc-scene svg"), true)) })),
  ...projects.map((p) => ({
    slug: `project-${p.id}`,
    kicker: `${kindOf(p)} case study`,
    title: p.name,
    sub: p.summary,
    path: `/projects/${p.id}/`,
    visual: async () => {
      const first = p.shots[0];
      if (!first) return frame(shot(await capture(`/projects/${p.id}/`, ".study-hero__figure .dg"), true));
      const entry = media[first.media];
      return frame(shot(image(first.media, 1280), entry.width <= 512));
    },
  })),
];

let made = 0;
for (const card of cards) {
  if (only.length && !only.includes(card.slug)) continue;
  const html = page({ ...card, visual: await card.visual() });
  const tab = await cardContext.newPage();
  await tab.goto(`${base}/robots.txt`);
  await tab.setContent(html, { waitUntil: "networkidle" });
  await tab.evaluate(() => document.fonts.ready);
  await tab.waitForTimeout(120);
  const jpeg = await tab.screenshot({ type: "jpeg", quality: 86 });
  await tab.close();
  writeFileSync(join(target, `${card.slug}.jpg`), jpeg);
  made++;
}
await browser.close();
server.close();
console.log(`build-og: ${made} cards written to public/og/`);
