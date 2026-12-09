import { test, expect, mockGoogleTag, dataLayer } from "./fixtures";

const google = (urls: string[]) => urls.filter((url) => /google|gtag|doubleclick|analytics/i.test(url));

test.describe("first visit", () => {
  test.use({ consent: null, analyticsHost: true });

  test("nothing is measured before a choice is made, and both choices carry equal weight", async ({ page, external, context }) => {
    const tag = await mockGoogleTag(page);
    await page.goto("/");
    const panel = page.locator("aside.consent");
    await expect(panel).toBeVisible();
    const accept = panel.getByRole("button", { name: "Accept Analytics" });
    const decline = panel.getByRole("button", { name: "Decline Analytics" });
    const [a, d] = await Promise.all([accept.boundingBox(), decline.boundingBox()]);
    expect(Math.abs(a!.height - d!.height)).toBeLessThan(1);
    expect(await accept.getAttribute("class")).toBe(await decline.getAttribute("class"));

    await page.getByRole("link", { name: "About" }).first().click();
    await expect(page).toHaveURL(/\/about\/$/);
    await page.waitForTimeout(500);
    expect(tag).toHaveLength(0);
    expect(google(external)).toHaveLength(0);
    expect((await context.cookies()).length).toBe(0);
    expect(await dataLayer(page)).toHaveLength(0);
  });

  test("declining keeps analytics off and the question is not asked again", async ({ page, external, context }) => {
    const tag = await mockGoogleTag(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Decline Analytics" }).click();
    await expect(page.locator("aside.consent")).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem("j0hnvexcoder-analytics-consent"))).toBe("denied");
    await page.reload();
    await page.waitForTimeout(400);
    await expect(page.locator("aside.consent")).toHaveCount(0);
    expect(tag).toHaveLength(0);
    expect(google(external)).toHaveLength(0);
    expect((await context.cookies()).length).toBe(0);
  });

  test("accepting starts analytics with advertising features off and clean page addresses", async ({ page }) => {
    const tag = await mockGoogleTag(page);
    await page.goto("/contact/?service=booking-systems&email=ana@example.com");
    await page.getByRole("button", { name: "Accept Analytics" }).click();
    await expect(page.locator("aside.consent")).toBeHidden();
    await expect.poll(() => tag.length).toBe(1);
    expect(tag[0]).toContain("id=G-11E1T1HREX");
    const layer = await dataLayer(page);
    const consent = layer.find((entry) => entry[0] === "consent");
    expect(consent?.[2]).toEqual({ analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    const config = layer.find((entry) => entry[0] === "config")?.[2] as Record<string, unknown>;
    expect(config).toMatchObject({ send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    const view = layer.find((entry) => entry[0] === "event" && entry[1] === "page_view")?.[2] as Record<string, string>;
    // The query string (which could carry personal data) is never reported.
    expect(view.page_location).toBe("https://johnvexcoder.github.io/contact/");
    expect(JSON.stringify(layer)).not.toContain("ana@example.com");
  });
});

test.describe("with analytics accepted", () => {
  test.use({ consent: "granted", analyticsHost: true });

  test("each page is counted once, unknown addresses are reported as the 404 page", async ({ page }) => {
    await mockGoogleTag(page);
    await page.goto("/");
    await page.getByRole("link", { name: "About" }).first().click();
    await expect(page).toHaveURL(/\/about\/$/);
    await page.goto("/reset/secret-token-123/");
    const views = (await dataLayer(page)).filter((entry) => entry[0] === "event" && entry[1] === "page_view").map((entry) => (entry[2] as Record<string, string>).page_location);
    expect(views).toEqual(["https://johnvexcoder.github.io/404/"]);
    await page.goto("/");
    await page.getByRole("link", { name: "About" }).first().click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect.poll(async () => (await dataLayer(page)).filter((entry) => entry[1] === "page_view").map((entry) => (entry[2] as Record<string, string>).page_location)).toEqual(["https://johnvexcoder.github.io/", "https://johnvexcoder.github.io/about/"]);
  });

  test("interaction events carry only short identifiers", async ({ page }) => {
    await mockGoogleTag(page);
    await page.goto("/services/");
    await page.getByRole("main").locator('a[data-ev="service_inquiry_click"]').first().click();
    await expect(page).toHaveURL(/\/contact\/$/);
    const event = (await dataLayer(page)).find((entry) => entry[0] === "event" && entry[1] === "service_inquiry_click");
    expect(event?.[2]).toEqual({ service_id: "overview", location: "services-hero", send_to: "G-11E1T1HREX" });
  });

  test("consent can be withdrawn from Privacy Settings, which stops analytics and removes its cookies", async ({ page, context, baseURL }) => {
    const tag = await mockGoogleTag(page);
    await context.addCookies([
      { name: "j0portfolio_ga", value: "GA1.1.1.1", url: baseURL! },
      { name: "j0portfolio_ga_11E1T1HREX", value: "GS1.1.1", url: baseURL! },
      { name: "unrelated", value: "keep", url: baseURL! },
    ]);
    await page.goto("/");
    await expect.poll(() => tag.length).toBe(1);
    await page.locator("footer").getByRole("button", { name: "Privacy Settings" }).click();
    const panel = page.locator("aside.consent");
    await expect(panel).toBeVisible();
    await expect(panel).toContainText("Current choice: analytics accepted.");
    await Promise.all([page.waitForEvent("load"), panel.getByRole("button", { name: "Decline Analytics" }).click()]);
    expect(await page.evaluate(() => localStorage.getItem("j0hnvexcoder-analytics-consent"))).toBe("denied");
    await expect(page.locator("script#j0-ga4")).toHaveCount(0);
    expect((await context.cookies()).map((cookie) => cookie.name)).toEqual(["unrelated"]);
    expect(tag).toHaveLength(1);
  });
});

test.describe("outside the production address", () => {
  test.use({ consent: "granted", analyticsHost: false });
  test("analytics never starts, even when accepted", async ({ page, external }) => {
    await page.goto("/");
    await page.waitForTimeout(500);
    expect(google(external)).toHaveLength(0);
    expect(await dataLayer(page)).toHaveLength(0);
  });
});
