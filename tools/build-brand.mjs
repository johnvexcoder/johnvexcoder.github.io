// Makes the site icons and the logo files for other places (profiles, print) from lib/brand-mark.json.
// Run `node tools/build-brand.mjs` after changing the logo, then commit what it writes.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { root } from "../scripts/lib.mjs";

const mark = JSON.parse(readFileSync(join(root, "lib/brand-mark.json"), "utf8"));
const [x, y, w, h] = mark.viewBox.split(" ").map(Number);
const navy = "#080c14";
const onDark = { ink: "#e6ecf5", slash: "#76b7ff" };
const onLight = { ink: "#0f1724", slash: "#2566ad" };
const black = { ink: "#000000", slash: "#000000" };
const white = { ink: "#ffffff", slash: "#ffffff" };

const shapes = ({ ink, slash }) => `<path fill="${ink}" d="${mark.brackets}"/><path fill="none" stroke="${slash}" stroke-width="${mark.width}" stroke-linecap="round" d="${mark.slash}"/>`;
const plain = (colours) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${mark.viewBox}" width="${w * 4}" height="${h * 4}">${shapes(colours)}</svg>\n`;
/** The logo centred on a square navy tile, filling `share` of its width. */
const tile = (share, radius) => {
  const scale = (64 * share) / w;
  const move = [32 - (x + w / 2) * scale, 32 - (y + h / 2) * scale].map((n) => +n.toFixed(3));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="${radius}" fill="${navy}"/><g transform="translate(${move.join(" ")}) scale(${+scale.toFixed(4)})">${shapes(onDark)}</g></svg>\n`;
};
const png = (svg, width) => sharp(Buffer.from(svg), { density: Math.min(2400, Math.max(72, width * 4)) }).resize({ width }).png({ compressionLevel: 9 }).toBuffer();

/** An .ico holding one PNG per size. */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((image) => image.data)]);
}

const site = (file, data) => writeFileSync(join(root, "public", file), data);
const small = tile(0.84, 13);
site("icon.svg", small);
site("favicon.ico", ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(small, size) })))));
site("apple-touch-icon.png", await png(tile(0.64, 0), 180));

const kit = join(root, "assets/brand");
mkdirSync(kit, { recursive: true });
const save = (file, data) => writeFileSync(join(kit, file), data);
for (const [name, colours] of Object.entries({ "on-dark": onDark, "on-light": onLight, black, white })) {
  save(`logo-${name}.svg`, plain(colours));
  save(`logo-${name}.png`, await png(plain(colours), 1200));
}
save("profile-picture.png", await png(tile(0.56, 0), 1024));
console.log("build-brand: 3 site icons and 9 logo files written");
