import { test, expect } from "./fixtures";

const sizes = [
  ["wide desktop", { width: 1920, height: 1080 }],
  ["laptop", { width: 1366, height: 768 }],
  ["small laptop", { width: 1024, height: 768 }],
  ["tablet", { width: 820, height: 1100 }],
  ["phone", { width: 390, height: 844 }],
  ["small phone", { width: 360, height: 640 }],
] as const;

for (const [name, size] of sizes) {
  test(`hero on a ${name}: the portrait is centred, whole and unobstructed`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/");
    const image = page.locator(".hero__figure img");
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    // Let the scene finish drawing so every layer is in place.
    await expect(page.locator(".hero__inner")).toHaveAttribute("data-drawn", "", { timeout: 10_000 });

    const report = await page.evaluate(() => {
      const box = (el: Element) => el.getBoundingClientRect();
      const hero = box(document.querySelector(".hero")!);
      const figure = box(document.querySelector(".hero__figure")!);
      const img = document.querySelector<HTMLImageElement>(".hero__figure img")!;
      const shown = box(img);
      // Where the head and face sit inside the photograph (measured on the 4:5 portrait), with a margin.
      const head = { left: figure.left + figure.width * 0.36, right: figure.left + figure.width * 0.64, top: figure.top, bottom: figure.top + figure.height * 0.31 };
      const crosses = (r: DOMRect) => r.width > 0 && r.height > 0 && r.left < head.right && r.right > head.left && r.top < head.bottom && r.bottom > head.top;
      const visible = (el: Element) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
      const inFront = [...document.querySelectorAll(".hero__world--front svg *")].filter(visible);
      const copy = [...document.querySelectorAll(".hero__t, .hero__lead, .hero__facts, .hero__lead .btn")].filter(visible);
      const stations = [...document.querySelectorAll(".hx-stn")].filter(visible);
      const overlap = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
      const blocks = [...document.querySelectorAll(".hero__t, .hero__lead p, .hero__lead .btn, .hero__role, .hero__now")].filter(visible).map(box);
      let collisions = 0;
      for (let a = 0; a < blocks.length; a++) for (let b = a + 1; b < blocks.length; b++) if (overlap(blocks[a], blocks[b])) collisions++;
      return {
        offCentre: Math.abs(figure.left + figure.width / 2 - (hero.left + hero.width / 2)),
        natural: img.naturalWidth / img.naturalHeight,
        displayed: shown.width / shown.height,
        fit: getComputedStyle(img).objectFit,
        clippedByHero: shown.top < hero.top - 1 || shown.left < hero.left - 1 || shown.right > hero.right + 1,
        frontOverHead: inFront.filter((el) => crosses(box(el))).length,
        copyOverHead: copy.filter((el) => crosses(box(el))).length,
        stationsOverHead: stations.filter((el) => crosses(box(el))).length,
        frontLayerCount: inFront.length,
        stations: stations.length,
        collisions,
        heroHeight: hero.height,
        viewport: innerHeight,
        columns: getComputedStyle(document.querySelector(".hero__inner")!).display,
      };
    });

    expect(report.offCentre, "portrait is at the horizontal centre of the whole hero").toBeLessThanOrEqual(1);
    expect(Math.abs(report.natural - report.displayed), "portrait keeps its proportions").toBeLessThan(0.02);
    expect(report.clippedByHero).toBe(false);
    expect(report.frontOverHead, "nothing in front of the photograph crosses the head").toBe(0);
    expect(report.copyOverHead, "no text or button crosses the head").toBe(0);
    expect(report.stationsOverHead, "no interface panel crosses the head").toBe(0);
    expect(report.frontLayerCount).toBeGreaterThan(0);
    expect(report.stations).toBeGreaterThanOrEqual(2);
    expect(report.collisions, "text and buttons do not overlap each other").toBe(0);
    expect(report.columns, "not a two-column grid").not.toBe("grid");
    if (size.width >= 1024) expect(report.heroHeight, "hero fits in the first screen with the marquee below").toBeLessThan(report.viewport);
  });
}

test("the technology marquee comes directly after the hero", async ({ page }) => {
  await page.goto("/");
  const gap = await page.evaluate(() => {
    const hero = document.querySelector(".hero")!;
    const next = hero.nextElementSibling!;
    return { next: next.className, gap: next.getBoundingClientRect().top - hero.getBoundingClientRect().bottom };
  });
  expect(gap.next).toContain("section--marquee");
  expect(Math.abs(gap.gap)).toBeLessThan(2);
});

test("skills and experience sit after featured projects and before testimonials", async ({ page }) => {
  await page.goto("/");
  const order = await page.evaluate(() => [...document.querySelectorAll("main > section, main section[aria-labelledby]")].map((section) => section.getAttribute("aria-labelledby")));
  const at = (id: string) => order.indexOf(id);
  expect(at("hero-title")).toBe(0);
  expect(at("tech-title")).toBe(1);
  expect(at("featured-title")).toBeGreaterThan(at("tech-title"));
  expect(at("experience-title")).toBeGreaterThan(at("featured-title"));
  expect(at("reviews-title")).toBeGreaterThan(at("experience-title"));
});

test("the review form is reachable only from the footer", async ({ page }) => {
  await page.goto("/");
  const triggers = page.getByRole("button", { name: /leave a review/i });
  await expect(triggers).toHaveCount(1);
  await expect(page.locator("footer").getByRole("button", { name: /leave a review/i })).toHaveCount(1);
  await expect(page.getByRole("main").getByRole("link", { name: /review/i })).toHaveCount(0);
});

test("the footer copyright names J0hnvexcoder and moves to the new year without a deploy", async ({ page }) => {
  const line = page.locator("footer .foot__base > p");
  const now = new Date().getFullYear();
  await page.goto("/");
  await expect(line).toHaveText(`© ${now} J0hnvexcoder`);
  await page.clock.setFixedTime(new Date(now + 1, 5, 15));
  await page.reload();
  await expect(line).toHaveText(`© ${now + 1} J0hnvexcoder`);
});

test("the site is dark only, with no theme switch", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe("rgb(8, 12, 20)");
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe("dark");
  await expect(page.getByRole("button", { name: /theme|light mode|dark mode/i })).toHaveCount(0);
});
