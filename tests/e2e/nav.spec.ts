import { test, expect, isDesktop } from "./fixtures";

test("the skip link is the first stop and moves focus to the content", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari only tabs to links when the user enables it in system settings.");
  test.skip(!isDesktop(page));
  await page.goto("/about/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main#main")).toBeFocused();
});

test("desktop navigation: the Services menu opens, lists all nine services and closes with Escape", async ({ page }) => {
  test.skip(!isDesktop(page));
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Services" });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const menu = page.locator("#services-menu");
  await expect(menu).toBeVisible();
  await expect(menu.locator(".menu__item")).toHaveCount(9);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await menu.locator(".menu__item").first().click();
  await expect(page).toHaveURL(/\/services\/[a-z-]+\/$/);
  await expect(menu).toBeHidden();
  await expect(page.locator("h1")).toBeVisible();
});

test("desktop navigation marks the current page", async ({ page }) => {
  test.skip(!isDesktop(page));
  await page.goto("/projects/");
  await expect(page.locator("header .nav").getByRole("link", { name: "Projects" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("header .nav").getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current", "page");
});

test("mobile navigation: the menu opens, navigates and closes", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile");
  await page.goto("/");
  const burger = page.getByRole("button", { name: "Open menu" });
  await expect(burger).toBeVisible();
  // Layout size, not the on-screen box: the header may still be sliding in, and a fractional position
  // reports a 44 px button as 43.999998 px.
  const size = await burger.evaluate((el: HTMLElement) => Math.min(el.offsetWidth, el.offsetHeight));
  expect(size, "touch target").toBeGreaterThanOrEqual(44);
  await burger.click();
  const panel = page.locator("#mobile-menu");
  await expect(panel).toBeVisible();
  await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
  await expect(panel.locator(".mobile__services .menu__item")).toHaveCount(9);
  await panel.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(panel).toBeHidden();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Close menu" }).click();
  await expect(panel).toBeHidden();
});

test("moving between pages keeps the header, updates the title and starts at the top", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 900));
  const home = await page.title();
  await page.locator("footer").getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.locator("h1")).toBeVisible();
  expect(await page.title()).not.toBe(home);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator(".hero__figure img")).toBeVisible();
});

test("project pages open from the projects list and link back", async ({ page }) => {
  await page.goto("/projects/");
  const first = page.getByRole("main").locator('a[data-ev="project_explore"]').first();
  const href = await first.getAttribute("href");
  await first.click({ force: true });
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.getByRole("navigation", { name: /breadcrumb/i }).getByRole("link", { name: "Projects" })).toBeVisible();
});

test("external links open safely in a new tab", async ({ page }) => {
  await page.goto("/contact/");
  const outbound = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')].map((a) => ({ href: a.href, rel: a.rel })));
  expect(outbound.length).toBeGreaterThan(0);
  for (const link of outbound) expect(link.rel, link.href).toContain("noopener");
});
