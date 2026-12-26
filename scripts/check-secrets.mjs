// Scans the source tree and the static export for anything that looks like a private credential.
// Only four identifiers are meant to be public, and they are listed here by name.
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { out, root, walk } from "./lib.mjs";

const allowed = {
  "Web3Forms public access key": "e3a6dce6-8fe3-491f-b09c-ec0fc353846a",
  "hCaptcha site key": "50b2fe65-b00b-4b9e-ad62-3ba471098be2",
  "GA4 measurement ID": "G-11E1T1HREX",
  // Published at /<key>.txt on purpose: it is how IndexNow checks that a change notice comes from this site.
  "IndexNow key": "7a1acdb3d5592e8e9dc558cb49fce15c",
};
const patterns = [
  ["private key block", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["GitHub token", /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Stripe secret key", /\b(sk|rk)_(live|test)_[0-9A-Za-z]{20,}\b/],
  ["Slack token", /\bxox[abprs]-[0-9A-Za-z-]{20,}\b/],
  ["hCaptcha secret", /\b(0x[0-9A-Fa-f]{40}|ES_[0-9a-f]{32})\b/],
  ["JSON Web Token", /\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/],
  ["password assignment", /\b(password|passwd|secret|api[_-]?secret|client[_-]?secret)\s*[:=]\s*["'][^"'\s]{8,}["']/i],
  ["bearer credential", /\bBearer\s+[A-Za-z0-9._-]{30,}/],
];
const text = new Set([".js", ".mjs", ".ts", ".tsx", ".json", ".html", ".css", ".txt", ".xml", ".md", ".yml", ".yaml", ".svg", ".webmanifest", ""]);
const skip = /(^|\/)(node_modules|\.next|\.git|out\/media|public\/media|assets\/masters)(\/|$)|package-lock\.json$|J0hnvexcoder_Portfolio_Master_Prompt_Final\.md$|\.zip$/;

const findings = [];
const files = [];
for (const file of walk(root)) {
  const name = relative(root, file);
  if (skip.test(name)) continue;
  if (/(^|\/)\.env(\.|$)/.test(name) && !name.endsWith(".env.example")) findings.push(`${name}: environment file present in the project tree`);
  if (!text.has(extname(file)) || statSync(file).size > 3_000_000) continue;
  files.push(file);
}
for (const file of files) {
  const name = relative(root, file);
  const body = readFileSync(file, "utf8");
  for (const [label, pattern] of patterns) {
    const match = body.match(pattern);
    if (match && !(name === "scripts/check-secrets.mjs")) findings.push(`${name}: possible ${label} (${match[0].slice(0, 12)}…)`);
  }
}

// The public identifiers may appear in the export; nothing else UUID-shaped should sit next to a key name.
const exported = existsSync(out) ? files.filter((f) => f.startsWith(out)) : [];
const keyNamed = /(access[_-]?key|secret|token|api[_-]?key)["']?\s*[:=]\s*["']([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})["']/gi;
for (const file of exported) {
  const body = readFileSync(file, "utf8");
  for (const match of body.matchAll(keyNamed)) if (!Object.values(allowed).includes(match[2])) findings.push(`${relative(root, file)}: unexpected key-like value beside "${match[1]}"`);
}

if (findings.length) {
  console.error(`check-secrets: ${findings.length} finding(s)\n` + findings.map((f) => "  ✗ " + f).join("\n"));
  process.exit(1);
}
console.log(`check-secrets: ${files.length} text files scanned (${exported.length} in the export), no private credentials found. Public identifiers by design: ${Object.keys(allowed).join(", ")}.`);
