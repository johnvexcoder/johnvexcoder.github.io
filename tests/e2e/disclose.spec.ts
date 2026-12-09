import { test, expect, isDesktop } from "./fixtures";

const faq = "/services/business-websites/";
const away = { x: 4, y: 4 };

test.describe("hover to preview, click to keep open (desktop pointer)", () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name === "mobile", "Touch screens use tap only; covered below.");
    await page.goto(faq);
    await page.locator("details[data-disclose]").first().scrollIntoViewIfNeeded();
    await page.mouse.move(away.x, away.y);
  });

  test("hovering a question opens it, and moving away closes it again", async ({ page }) => {
    const first = page.locator("details[data-disclose]").nth(0);
    await expect(first).not.toHaveAttribute("open", "");
    await first.locator("summary").hover();
    await expect(first).toHaveAttribute("open", "");
    await expect(first).toHaveAttribute("data-peek", "");
    await expect(first.locator(":scope > :not(summary)")).toBeVisible();
    await page.mouse.move(away.x, away.y);
    await expect(first).not.toHaveAttribute("open", "", { timeout: 3000 });
    await expect(first).not.toHaveAttribute("data-peek", "");
  });

  test("clicking keeps it open after the pointer leaves; clicking again closes it", async ({ page }) => {
    const first = page.locator("details[data-disclose]").nth(0);
    await first.locator("summary").hover();
    await expect(first).toHaveAttribute("open", "");
    await first.locator("summary").click();
    await expect(first).toHaveAttribute("data-locked", "");
    await page.mouse.move(away.x, away.y);
    await page.waitForTimeout(700);
    await expect(first).toHaveAttribute("open", "");

    await first.locator("summary").click();
    await expect(first).not.toHaveAttribute("open", "", { timeout: 3000 });
    await expect(first).not.toHaveAttribute("data-locked", "");
    // It stays closed under a resting pointer, and previews again after the pointer has left and returned.
    await page.waitForTimeout(500);
    await expect(first).not.toHaveAttribute("open", "");
    await page.mouse.move(away.x, away.y);
    await first.locator("summary").hover();
    await expect(first).toHaveAttribute("open", "");
  });

  test("the list stays steady under the pointer: previews above stay until the pointer leaves, previews below close", async ({ page }) => {
    const items = page.locator("details[data-disclose]");
    await items.nth(0).locator("summary").click();
    await expect(items.nth(0)).toHaveAttribute("data-locked", "");
    // Let the locked answer finish opening, so the next question has stopped moving before it is pointed at.
    await page.waitForTimeout(400);
    await items.nth(1).locator("summary").hover();
    await expect(items.nth(1)).toHaveAttribute("open", "");
    // Moving down: the preview above stays open, so the question being pointed at does not slide away.
    await items.nth(2).locator("summary").hover();
    await expect(items.nth(2)).toHaveAttribute("open", "");
    await page.waitForTimeout(500);
    await expect(items.nth(1)).toHaveAttribute("open", "");
    await expect(items.nth(3)).not.toHaveAttribute("open", "");
    // Moving back up: the preview below closes at once.
    await items.nth(1).locator("summary").hover();
    await expect(items.nth(2)).not.toHaveAttribute("open", "", { timeout: 3000 });
    await expect(items.nth(1)).toHaveAttribute("open", "");
    // Leaving the list closes every preview and keeps the locked one.
    await page.mouse.move(away.x, away.y);
    await expect(items.nth(1)).not.toHaveAttribute("open", "", { timeout: 3000 });
    await expect(items.nth(0)).toHaveAttribute("open", "");
  });

  test("scrolling the page under a resting pointer opens nothing", async ({ page }) => {
    const items = page.locator("details[data-disclose]");
    const box = (await items.nth(0).boundingBox())!;
    await page.mouse.move(box.x + 40, Math.max(box.y - 60, 80));
    await page.mouse.wheel(0, 90);
    await page.waitForTimeout(700);
    expect(await items.evaluateAll((all) => all.filter((el) => (el as HTMLDetailsElement).open).length)).toBe(0);
  });

  test("opening and closing is animated, and highlighted while open", async ({ page }) => {
    const first = page.locator("details[data-disclose]").nth(0);
    const resting = await first.evaluate((el) => getComputedStyle(el).backgroundColor);
    await first.locator("summary").hover();
    await expect(first).toHaveAttribute("open", "");
    const animated = await first.evaluate((el) => el.querySelector(":scope > :not(summary)")!.getAnimations().length);
    expect(animated).toBeGreaterThan(0);
    await expect.poll(() => first.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(resting);
  });

  test("Escape dismisses a hover preview", async ({ page }) => {
    const first = page.locator("details[data-disclose]").nth(0);
    await first.locator("summary").hover();
    await expect(first).toHaveAttribute("open", "");
    await page.keyboard.press("Escape");
    await expect(first).not.toHaveAttribute("open", "", { timeout: 3000 });
  });

  test("training records on the About page preview on hover too", async ({ page }) => {
    await page.goto("/about/");
    const record = page.locator(".learn details[data-disclose]").first();
    await record.scrollIntoViewIfNeeded();
    await page.mouse.move(away.x, away.y);
    await record.locator("summary").hover();
    await expect(record).toHaveAttribute("open", "");
    await record.locator("summary").click();
    await expect(record).toHaveAttribute("data-locked", "");
  });
});

test("the keyboard opens and closes a question without a pointer", async ({ page }) => {
  test.skip(!isDesktop(page), "Hardware keyboard behaviour is checked on desktop browsers.");
  await page.goto(faq);
  const first = page.locator("details[data-disclose]").nth(0);
  await first.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(first).toHaveAttribute("open", "");
  await expect(first).toHaveAttribute("data-locked", "");
  await page.keyboard.press("Space");
  await expect(first).not.toHaveAttribute("open", "", { timeout: 3000 });
});

test("a tap opens and closes a question on a touch screen", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  await page.goto(faq);
  const first = page.locator("details[data-disclose]").nth(0);
  await first.locator("summary").tap();
  await expect(first).toHaveAttribute("open", "");
  await expect(first.locator(":scope > :not(summary)")).toBeVisible();
  await first.locator("summary").tap();
  await expect(first).not.toHaveAttribute("open", "", { timeout: 3000 });
});

test("with reduced motion a question opens at once, with no animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(faq);
  const first = page.locator("details[data-disclose]").nth(0);
  await first.locator("summary").click();
  await expect(first).toHaveAttribute("open", "");
  expect(await first.evaluate((el) => el.querySelector(":scope > :not(summary)")!.getAnimations().length)).toBe(0);
});
