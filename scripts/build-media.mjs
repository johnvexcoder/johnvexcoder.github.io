// Builds responsive, non-destructive derivatives of the masters in assets/ into
// public/media/ and writes content/generated/media.json. Masters are never cropped:
// every derivative keeps the full image and its aspect ratio. Incremental by mtime.
import sharp from "sharp";
import { mkdirSync, readdirSync, statSync, existsSync, writeFileSync, readFileSync, copyFileSync } from "node:fs";
import { join, extname, basename } from "node:path";
import * as simpleIcons from "simple-icons";

const ROOT = join(import.meta.dirname, "..");
const MASTERS = join(ROOT, "assets/masters");
const OUT = join(ROOT, "public/media");
const manifest = {};
const fresh = (src, dest) => existsSync(dest) && statSync(dest).mtimeMs >= statSync(src).mtimeMs;
const ensure = (dir) => mkdirSync(dir, { recursive: true });

async function raster(group, file, widths, formats, quality = 80) {
  const src = join(MASTERS, group, file);
  const key = `${group}/${basename(file, extname(file))}`;
  const meta = await sharp(src).metadata();
  const sizes = [...new Set(widths.map((w) => Math.min(w, meta.width)))];
  const variants = [];
  ensure(join(OUT, group));
  for (const format of formats)
    for (const width of sizes) {
      const height = Math.round((meta.height * width) / meta.width);
      const rel = `/media/${key}-${width}.${format}`;
      const dest = join(ROOT, "public", rel);
      if (!fresh(src, dest)) {
        const pipeline = sharp(src, { limitInputPixels: false }).resize({ width });
        await (format === "avif" ? pipeline.avif({ quality: quality - 22, effort: 5 }) : pipeline.webp({ quality, effort: 5 })).toFile(dest);
      }
      variants.push({ src: rel, width, height, format, bytes: statSync(dest).size });
    }
  manifest[key] = { width: meta.width, height: meta.height, kind: meta.height / meta.width > 2 ? "fullpage" : "image", masterBytes: statSync(src).size, variants };
}

function vector(group, file) {
  const key = `${group}/${basename(file, ".svg")}`;
  ensure(join(OUT, group));
  const dest = join(OUT, group, file);
  if (!fresh(join(MASTERS, group, file), dest)) copyFileSync(join(MASTERS, group, file), dest);
  manifest[key] = { kind: "vector", variants: [{ src: `/media/${group}/${file}`, format: "svg" }] };
}

for (const file of readdirSync(join(MASTERS, "projects"))) {
  const meta = await sharp(join(MASTERS, "projects", file)).metadata();
  const tall = meta.height / meta.width > 2;
  await raster("projects", file, tall ? [480, 800, 1366] : [480, 960, 1600], ["webp"], tall ? 78 : 82);
}
for (const file of readdirSync(join(MASTERS, "logos")))
  extname(file) === ".svg" ? vector("logos", file) : await raster("logos", file, [64, 128], ["webp"], 86);
for (const file of readdirSync(join(MASTERS, "avatars"))) vector("avatars", file);
await raster("person", "portrait.webp", [400, 640, 960], ["avif", "webp"], 84);
await raster("person", "desk.png", [480, 768, 1122], ["avif", "webp"], 80);
await raster("person", "djing.jpg", [360, 720], ["webp"], 78);

// Technology marks. Coloured marks keep their brand fills; single-colour marks are
// given the brand colour, or a light neutral where the brand colour is too dark to
// read on the midnight background. Shapes are never altered.
const LIGHT = "#E6ECF5";
const tint = {
  nextjs: LIGHT, vercel: LIGHT, express: LIGHT, chatgpt: LIGHT, codex: LIGHT, framermotion: LIGHT,
  linux: LIGHT, opencode: LIGHT, tailscale: LIGHT, threejs: LIGHT, sqlite: LIGHT,
  claude: "#D97757", cloudflare: "#F38020", gsap: "#0AE448", hostinger: "#8C6CF5", netlify: "#00C7B7",
  php: "#8892BF", playwright: "#2EAD33", ubuntu: "#E95420", vscode: "#2AA5F2", zod: "#5B8FF0",
};
const recolor = { github: { "#181616": LIGHT }, bash: { "#293138": LIGHT }, wordpress: { "#494949": LIGHT }, zustand: {} };
// Marks drawn from Simple Icons (CC0). Proxmox and NGINX replace wide wordmarks that were unreadable at icon size.
const fromSimpleIcons = { figma: "siFigma", fedora: "siFedora", adguard: "siAdguard", uptimekuma: "siUptimekuma", proxmox: "siProxmox", nginx: "siNginx" };
// Social marks for contact links: drawn in the neutral text colour, never as decoration.
const socialMarks = { x: "siX", telegram: "siTelegram", whatsapp: "siWhatsapp", upwork: "siUpwork", "github-mark": "siGithub" };
ensure(join(OUT, "icons"));
const icons = {};
for (const file of readdirSync(join(ROOT, "assets/icons"))) {
  const id = basename(file, ".svg");
  let svg = readFileSync(join(ROOT, "assets/icons", file), "utf8");
  if (tint[id]) {
    // Replace any fill already on the root (two fill attributes is invalid XML and the image fails to load),
    // and resolve currentColor, which an <img> would otherwise paint black.
    svg = svg.replace(/<svg\b[^>]*>/, (root) => root.replace(/\sfill="[^"]*"/g, "").replace("<svg", `<svg fill="${tint[id]}"`)).replaceAll("currentColor", tint[id]);
  }
  for (const [from, to] of Object.entries(recolor[id] || {})) svg = svg.replaceAll(from, to);
  writeFileSync(join(OUT, "icons", file), svg);
  icons[id] = `/media/icons/${file}`;
}
for (const [id, name] of Object.entries(fromSimpleIcons)) {
  const icon = simpleIcons[name];
  writeFileSync(join(OUT, "icons", `${id}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#${icon.hex}"><path d="${icon.path}"/></svg>`);
  icons[id] = `/media/icons/${id}.svg`;
}
for (const [id, name] of Object.entries(socialMarks)) {
  const icon = simpleIcons[name];
  if (icon) writeFileSync(join(OUT, "icons", `${id}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${LIGHT}"><path d="${icon.path}"/></svg>`);
}
// Self-hosted variable fonts (SIL OFL 1.1), Latin subset only, at stable URLs so they can be preloaded.
ensure(join(OUT, "fonts"));
for (const [pkg, file, out] of [
  ["@fontsource-variable/sora", "sora-latin-wght-normal.woff2", "sora.woff2"],
  ["@fontsource-variable/instrument-sans", "instrument-sans-latin-wght-normal.woff2", "instrument-sans.woff2"],
]) {
  copyFileSync(join(ROOT, "node_modules", pkg, "files", file), join(OUT, "fonts", out));
  copyFileSync(join(ROOT, "node_modules", pkg, "LICENSE"), join(ROOT, "public/licenses", `${out.replace(".woff2", "")}-OFL.txt`));
}
ensure(join(ROOT, "content/generated"));
writeFileSync(join(ROOT, "content/generated/media.json"), JSON.stringify({ images: manifest, icons }, null, 1));
const bytes = Object.values(manifest).flatMap((m) => m.variants).reduce((n, v) => n + (v.bytes || 0), 0);
console.log(`media: ${Object.keys(manifest).length} images, ${Object.keys(icons).length} icons, ${(bytes / 1e6).toFixed(1)} MB of derivatives`);
