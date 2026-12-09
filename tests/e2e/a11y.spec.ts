import AxeBuilder from "@axe-core/playwright";
import { test, expect, mockCaptcha } from "./fixtures";
import type { Page } from "@playwright/test";

/**
 * Automated checks only. axe finds a subset of accessibility problems; passing these tests is not a
 * statement of WCAG conformance. Manual keyboard and screen-reader review is listed in docs/TESTING.md.
 */
const pages = ["/", "/about/", "/services/", "/services/business-websites/", "/projects/", "/projects/smart-expense/", "/contact/", "/privacy-policy/", "/terms-and-conditions/", "/this-page-does-not-exist/"];
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];

async function audit(page: Page, include?: string) {
  let builder = new AxeBuilder({ page }).withTags(tags);
  if (include) builder = builder.include(include);
  const { violations } = await builder.analyze();
  return violations.map((violation) => `${violation.impact}: ${violation.id} — ${violation.help} (${violation.nodes.length}) e.g. ${violation.nodes[0]?.target.join(" ")}`);
}

// Reduced motion puts every element in its final, fully visible state, so contrast is measured on what is read.
test.use({ reducedMotion: "reduce" });
test.describe.configure({ timeout: 120_000 });

for (const path of pages) {
  test(`${path} has no automatically detectable accessibility violations`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    expect(await audit(page)).toEqual([]);
  });
}

test("open states: navigation menus, dialogs, consent panel and form errors", async ({ page }, info) => {
  await mockCaptcha(page);
  await page.goto("/");
  if (info.project.name === "mobile") await page.getByRole("button", { name: "Open menu" }).click();
  else await page.getByRole("button", { name: "Services" }).click();
  expect(await audit(page, "header.site-header")).toEqual([]);
  await page.keyboard.press("Escape");

  await page.locator("footer").getByRole("button", { name: "Accessibility" }).click();
  await expect(page.getByRole("dialog", { name: "Accessibility" })).toBeVisible();
  expect(await audit(page, "dialog[open]")).toEqual([]);
  await page.keyboard.press("Escape");

  await page.locator("footer").getByRole("button", { name: "Leave a Review" }).click();
  const review = page.getByRole("dialog", { name: "Leave a review" });
  await expect(review).toBeVisible();
  await review.getByRole("button", { name: "Send review" }).click();
  await expect(review.getByText("Enter your name.")).toBeVisible();
  expect(await audit(page, "dialog[open]")).toEqual([]);
  await page.keyboard.press("Escape");

  await page.locator("footer").getByRole("button", { name: "Privacy Settings" }).click();
  await expect(page.locator("aside.consent")).toBeVisible();
  expect(await audit(page, "aside.consent")).toEqual([]);

  await page.goto("/contact/");
  await page.locator("form#inquiry").getByRole("button", { name: /send/i }).click();
  await expect(page.locator("form#inquiry .field__error").first()).toBeVisible();
  expect(await audit(page, "form#inquiry")).toEqual([]);
});

test("every interactive control has a visible focus indicator", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari only tabs to links when the user enables it in system settings.");
  await page.goto("/");
  const missing: string[] = [];
  for (let step = 0; step < 24; step++) {
    await page.keyboard.press("Tab");
    const result = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      // A card whose whole surface is one link draws the ring on the card itself.
      const ring = [el, el.closest<HTMLElement>(".pcard, .svc-card, .svc-index__row")].some((node) => {
        if (!node) return false;
        const style = getComputedStyle(node);
        return (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2) || (node === el && style.boxShadow !== "none");
      });
      return { ring, label: `${el.tagName.toLowerCase()}.${el.className} "${(el.textContent ?? "").trim().slice(0, 30)}"` };
    });
    if (result && !result.ring) missing.push(result.label);
  }
  expect(missing).toEqual([]);
});

test("touch targets on a phone are at least 44 px in the header, hero and footer utilities", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  await page.goto("/");
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("header .site-header__burger, header .brand, .hero .btn, footer .foot__util")]
      .filter((el) => el.getClientRects().length > 0)
      .map((el) => ({ label: (el.textContent ?? el.getAttribute("aria-label") ?? "").trim().slice(0, 24), h: Math.round(el.getBoundingClientRect().height), w: Math.round(el.getBoundingClientRect().width) }))
      .filter((box) => box.h < 44 || box.w < 44),
  );
  expect(small).toEqual([]);
});
