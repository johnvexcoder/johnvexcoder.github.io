import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) =>
  fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const css = read("app/signature-edition.css");
// Top-level selector lists (the text before each `{`), comments removed.
const selectors = css
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .split("{")
  .slice(0, -1)
  .map((chunk) => chunk.split(/[;}]/).at(-1).trim())
  .filter((sel) => sel && !sel.startsWith("@"));

test("site-wide refinements cannot reach the protected hero", () => {
  assert.ok(selectors.length > 20);
  for (const selector of selectors) {
    assert.doesNotMatch(selector, /#home\b/, selector);
    assert.doesNotMatch(
      selector.replaceAll(":not(.hero *)", ""),
      /\.hero\b/,
      selector,
    );
    for (const part of selector.split(",")) {
      // A shared class is safe when it excludes the hero itself or is scoped
      // under a (non-hero, checked above) ancestor such as `.lab-reader > small`.
      const compound = part.trim().replace(/^:root\s*/, "");
      const shared = compound.search(/\.(eyebrow|button|text-link)\b/);
      if (shared === -1) continue;
      const scoped =
        /[\s>]/.test(
          compound.slice(0, shared).trim() + " ".repeat(shared > 0 ? 1 : 0),
        ) && shared > 0;
      if (!scoped)
        assert.match(
          part,
          /:not\(\.hero \*\)/,
          `shared class must exclude the hero: ${part.trim()}`,
        );
    }
  }
  const page = read("app/page.tsx");
  assert.match(
    read("app/layout.tsx"),
    /import "\.\/globals\.css";\nimport "\.\/signature-edition\.css";/,
  );
  assert.match(page, /<Hero \/>/);
});

test("case-study breadcrumb mirrors the BreadcrumbList structured data", () => {
  const page = read("app/work/[id]/page.tsx");
  const nav = page.slice(
    page.indexOf('className="case-breadcrumbs"'),
    page.indexOf('<header className="case-heading">'),
  );
  assert.deepEqual(
    [...nav.matchAll(/href="([^"]+)"/g)].map((m) => m[1]),
    ["/", "/work/"],
  );
  assert.match(page, /className="text-link" href="\/work\/"/);
  const data = read("lib/structured-data.ts");
  for (const route of ['new URL("/", origin)', 'new URL("/work/", origin)'])
    assert.ok(data.includes(route));
});

test("skill tooltips are generated from data the icon always renders", () => {
  const icon = read("components/SkillIcon.tsx");
  assert.doesNotMatch(icon, /skill-tooltip/);
  assert.equal((icon.match(/data-tool=\{name\}/g) || []).length, 2);
  assert.match(
    css + read("app/globals.css"),
    /\.skill-icon::after\s*\{\s*content: attr\(data-tool\)/,
  );
  for (const file of [
    "components/SkillIconController.tsx",
    "components/MarqueeMotion.tsx",
  ])
    assert.match(read(file), /getComputedStyle\((element|item), "::after"\)/);
});

test("each work card exposes one keyboard stop for its case study", () => {
  const projects = read("components/Projects.tsx");
  const card = projects.slice(
    projects.indexOf('<article key={p.id} className="work-card"'),
    projects.indexOf("</article>"),
  );
  const caseLinks = [
    ...card.matchAll(/<Link[\s\S]*?href=\{`\/work\/\$\{p\.id\}\/`\}[\s\S]*?>/g),
  ].map((m) => m[0]);
  assert.equal(caseLinks.length, 3);
  assert.equal(
    caseLinks.filter((link) => !/tabIndex=\{-1\}/.test(link)).length,
    1,
  );
  // Only the image duplicate leaves the accessibility tree; the visible
  // "Case study" text link stays reachable for speech input.
  assert.equal(
    caseLinks.filter((link) => /aria-hidden="true"/.test(link)).length,
    1,
  );
});
