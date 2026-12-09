import { test, expect, running } from "./fixtures";

const controls = /motion|animation|animations|pause|play\b|replay|restart/i;

test("the hero animates continuously on its own", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
  await expect(page.locator(".hero__inner")).toHaveAttribute("data-drawn", "", { timeout: 10_000 });
  await expect.poll(() => running(page, ".hero")).toBeGreaterThan(8);
  // Still running a full cycle later, without any interaction.
  await page.waitForTimeout(7000);
  expect(await running(page, ".hero")).toBeGreaterThan(8);
});

for (const path of ["/", "/about/", "/services/", "/services/business-websites/", "/projects/", "/projects/smart-expense/", "/contact/"]) {
  test(`${path} shows no motion, play, pause or replay control in the header or page body`, async ({ page }) => {
    await page.goto(path);
    for (const region of [page.locator("header.site-header"), page.getByRole("main")]) {
      await expect(region.getByRole("button", { name: controls })).toHaveCount(0);
      await expect(region.getByRole("switch")).toHaveCount(0);
      await expect(region.locator('[class*="motion-toggle"], [aria-pressed][class*="motion"]')).toHaveCount(0);
    }
  });
}

test("a device set to reduce motion gets a still page with everything visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduce");
  await page.waitForTimeout(600);
  expect(await running(page)).toBe(0);
  const hidden = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("[data-reveal], [data-pop], .hero__figure, .hero__title, .hero__lead")].filter((el) => el.getClientRects().length > 0 && Number(getComputedStyle(el).opacity) < 0.99).length);
  expect(hidden).toBe(0);
  await expect(page.locator(".hero__figure img")).toBeVisible();
  await expect(page.locator(".hx-stn:visible").first()).toBeVisible();
  // The marquee still lists every technology; it simply does not travel.
  await expect(page.locator(".section--marquee")).toBeVisible();
});

test("animation can be reduced from Accessibility in the footer, and the choice is remembered", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
  await page.locator("footer").getByRole("button", { name: "Accessibility" }).click();
  const dialog = page.getByRole("dialog", { name: "Accessibility" });
  await expect(dialog).toBeVisible();
  const option = dialog.getByRole("checkbox", { name: /reduce animation on this site/i });
  await expect(option).not.toBeChecked();
  await option.check();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduce");
  expect(await page.evaluate(() => localStorage.getItem("j0-motion"))).toBe("reduce");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect.poll(() => running(page)).toBe(0);

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduce");

  await page.locator("footer").getByRole("button", { name: "Accessibility" }).click();
  await dialog.getByRole("checkbox", { name: /reduce animation on this site/i }).uncheck();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "full");
  expect(await page.evaluate(() => localStorage.getItem("j0-motion"))).toBeNull();
  // Turning animation back on must not blank the page to replay entrances: everything stays visible, loops resume.
  const hidden = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter((el) => getComputedStyle(el).opacity === "0").length);
  expect(hidden).toBe(0);
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => running(page, ".hero")).toBeGreaterThan(0);
});

test("the Accessibility option reflects a device that already reduces motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about/");
  await page.locator("footer").getByRole("button", { name: "Accessibility" }).click();
  const option = page.getByRole("dialog", { name: "Accessibility" }).getByRole("checkbox");
  await expect(option).toBeChecked();
  await expect(option).toBeDisabled();
  await expect(page.getByText("Already reduced by your device setting.")).toBeVisible();
});

test("looping animation stops while its section is off screen", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".hero__inner")).toHaveAttribute("data-drawn", "", { timeout: 10_000 });
  await expect.poll(() => running(page, ".hero")).toBeGreaterThan(8);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => running(page, ".hero")).toBe(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => running(page, ".hero")).toBeGreaterThan(8);
});

test("the first visit plays a short introduction once, then the page is fully usable", async ({ browser, baseURL }) => {
  // A context of its own: this is the one test that must not skip the introduction.
  const context = await browser.newContext({ baseURL });
  await context.route((url) => url.origin !== new URL(baseURL!).origin, (route) => route.abort());
  await context.addInitScript(() => localStorage.setItem("j0hnvexcoder-analytics-consent", "denied"));
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-intro", /run|done/);
  await expect(page.locator("html")).toHaveAttribute("data-intro", "done", { timeout: 6000 });
  await expect(page.getByRole("link", { name: "Start a project" }).first()).toBeVisible();
  await page.reload();
  expect(await page.locator("html").getAttribute("data-intro")).toBeNull();
  await context.close();
});
