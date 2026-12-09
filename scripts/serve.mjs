// Serves the static export the way GitHub Pages does: directory indexes, a redirect to the
// trailing-slash form, and 404.html with a real 404 status. Usage: node scripts/serve.mjs [port]
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../out", import.meta.url)));
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".woff2": "font/woff2", ".pdf": "application/pdf", ".webmanifest": "application/manifest+json",
};

export function startServer(port = 4173, host = "127.0.0.1") {
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      pathname = "/";
    }
    const target = normalize(join(root, pathname));
    const send = (file, status = 200) => {
      res.writeHead(status, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" });
      if (req.method === "HEAD") return void res.end();
      createReadStream(file).pipe(res);
    };
    if (target !== root && !target.startsWith(root + "/")) return send(join(root, "404.html"), 404);
    if (existsSync(target) && statSync(target).isDirectory()) {
      if (!pathname.endsWith("/")) {
        res.writeHead(301, { location: pathname + "/" + url.search });
        return void res.end();
      }
      const index = join(target, "index.html");
      return existsSync(index) ? send(index) : send(join(root, "404.html"), 404);
    }
    if (existsSync(target)) return send(target);
    send(join(root, "404.html"), 404);
  });
  return new Promise((done) => server.listen(port, host, () => done(server)));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!existsSync(root)) {
    console.error("No export found. Run `npm run build` first.");
    process.exit(1);
  }
  const port = Number(process.argv[2] || process.env.PORT || 4173);
  await startServer(port);
  console.log(`Serving out/ at http://127.0.0.1:${port}`);
}
