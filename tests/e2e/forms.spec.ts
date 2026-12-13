import { test, expect, mockCaptcha, mockWeb3Forms, mockGoogleTag, dataLayer } from "./fixtures";

const person = { name: "Ana Reyes", email: "ana.reyes@example.com", message: "Hello — I would like to ask about a small business website." };

async function fillQuick(page: import("@playwright/test").Page) {
  const form = page.locator("form#quick");
  await form.scrollIntoViewIfNeeded();
  await form.getByLabel("Name").fill(person.name);
  await form.getByLabel("Email").fill(person.email);
  await form.getByLabel("Message").fill(person.message);
  return form;
}

test.describe("quick message (homepage)", () => {
  test("nothing is sent until the fields and the verification are complete", async ({ page, external }) => {
    await mockCaptcha(page);
    const sent = await mockWeb3Forms(page);
    await page.goto("/");
    const form = page.locator("form#quick");
    await form.scrollIntoViewIfNeeded();
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(form.getByText("Enter your name.")).toBeVisible();
    await expect(form.getByText("Enter your email address.")).toBeVisible();
    await expect(form.getByText("Write a short message.")).toBeVisible();
    await expect(form.getByText("Complete the verification before sending.")).toBeVisible();
    await expect(form.getByLabel("Name")).toBeFocused();
    await expect(form.getByLabel("Name")).toHaveAttribute("aria-invalid", "true");
    await expect(form.getByRole("status")).toContainText("4 fields need attention");

    await form.getByLabel("Name").fill(person.name);
    await expect(form.getByText("Enter your name.")).toBeHidden();
    await form.getByLabel("Email").fill("not-an-address");
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(form.getByText(/Enter a valid email address/)).toBeVisible();
    expect(sent).toHaveLength(0);
    expect(external.filter((url) => url.includes("web3forms"))).toHaveLength(0);
  });

  test("a verified message is sent once and confirmed only when the provider confirms it", async ({ page }) => {
    await mockCaptcha(page);
    const sent = await mockWeb3Forms(page, { delay: 1500 });
    await page.goto("/");
    const form = await fillQuick(page);
    await form.getByTestId("captcha").click();
    // Two submissions in the same instant: the second is ignored while the first is in flight.
    await form.evaluate((el: HTMLFormElement) => {
      el.requestSubmit();
      el.requestSubmit();
    });
    await expect(form.getByRole("button", { name: /Sending/ })).toBeDisabled();
    await expect(page.getByRole("heading", { name: "Message sent." })).toBeVisible();
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ name: person.name, email: person.email, message: person.message, replyto: person.email, workflow: "quick-contact", form_source: "home-quick", "h-captcha-response": "e2e-captcha-token" });
    expect(sent[0].access_key).toMatch(/^[0-9a-f-]{36}$/);
    expect(sent[0].subject).toContain("New message");
    expect(Object.keys(sent[0])).not.toContain("hp_field");
    expect(Object.keys(sent[0])).not.toContain("botcheck");

    await page.getByRole("button", { name: "Send another message" }).click();
    await expect(page.locator("form#quick").getByLabel("Name")).toHaveValue("");
  });

  for (const [label, reply, expected] of [
    ["the provider rejects it", { status: 200, body: { success: false, message: "Something went wrong" } }, /was not accepted/],
    ["the sending limit is reached", { status: 429, body: { success: false } }, /temporary sending limit/],
    ["the provider is down", { status: 503, body: {} }, /unavailable right now/],
    ["the connection drops", { fail: true }, /could not be confirmed as sent/],
  ] as const) {
    test(`when ${label}, the error is explained and the entries are kept`, async ({ page }) => {
      await mockCaptcha(page);
      const sent = await mockWeb3Forms(page, reply);
      await page.goto("/");
      const form = await fillQuick(page);
      await form.getByTestId("captcha").click();
      await form.getByRole("button", { name: "Send message" }).click();
      const alert = form.getByRole("alert").filter({ hasText: expected });
      await expect(alert).toBeVisible();
      await expect(alert.getByRole("link", { name: /@/ })).toHaveAttribute("href", /^mailto:/);
      await expect(page.getByRole("heading", { name: "Message sent." })).toHaveCount(0);
      await expect(form.getByLabel("Name")).toHaveValue(person.name);
      await expect(form.getByLabel("Email")).toHaveValue(person.email);
      await expect(form.getByLabel("Message")).toHaveValue(person.message);
      expect(sent).toHaveLength(1);
      // The used verification is cleared, so a resend needs a fresh one.
      await form.getByRole("button", { name: "Send message" }).click();
      await expect(form.getByText("Complete the verification before sending.")).toBeVisible();
      expect(sent).toHaveLength(1);
    });
  }

  test("a filled trap field is never sent anywhere", async ({ page }) => {
    await mockCaptcha(page);
    const sent = await mockWeb3Forms(page);
    await page.goto("/");
    const form = await fillQuick(page);
    await form.locator('input[name="hp_field"]').evaluate((el: HTMLInputElement) => (el.value = "I am a bot"));
    await form.getByTestId("captcha").click();
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(form.getByRole("alert").filter({ hasText: "was not accepted" })).toBeVisible();
    expect(sent).toHaveLength(0);
  });

  test("the verification service is only contacted once the visitor starts the form", async ({ page }) => {
    const calls: string[] = [];
    await page.route(/hcaptcha\.com/, (route) => {
      calls.push(route.request().url());
      return route.abort();
    });
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(800);
    expect(calls).toHaveLength(0);
    await page.locator("form#quick").getByLabel("Name").focus();
    await expect.poll(() => calls.length).toBeGreaterThan(0);
    // If it cannot load, the form says so and points to email.
    await expect(page.locator("form#quick").getByText(/verification could not load/i)).toBeVisible();
  });
});

test.describe("project inquiry (contact page)", () => {
  test("a service named in the address is preselected; anything else is ignored", async ({ page }) => {
    await page.goto("/contact/?service=booking-systems");
    await expect(page.locator('input[name="services"][value="booking-systems"]')).toBeChecked();
    await expect(page.locator('input[name="services"]:checked')).toHaveCount(1);
    for (const value of ["%3Cscript%3Ealert(1)%3C%2Fscript%3E", "nope", ""]) {
      await page.goto(`/contact/?service=${value}`);
      await expect(page.locator('input[name="services"]').first()).toBeVisible();
      await expect(page.locator('input[name="services"]:checked')).toHaveCount(0);
    }
  });

  test("service pages lead to the form with their own service selected", async ({ page }) => {
    await page.goto("/services/technical-seo/");
    await page.getByRole("main").locator('a[data-ev="service_inquiry_click"]').first().click();
    await expect(page).toHaveURL(/\/contact\/\?service=technical-seo$/);
    await expect(page.locator('input[name="services"][value="technical-seo"]')).toBeChecked();
  });

  test("a complete inquiry is sent with readable labels", async ({ page }) => {
    await mockCaptcha(page);
    const sent = await mockWeb3Forms(page);
    await page.goto("/contact/?service=cms-solutions");
    const form = page.locator("form#inquiry");
    await form.locator('input[name="services"][value="business-websites"]').check({ force: true });
    await form.locator('[name="name"]').fill(person.name);
    await form.locator('[name="email"]').fill(person.email);
    await form.locator('[name="company"]').fill("Reyes Dental Clinic");
    await form.locator('[name="website"]').fill("example.com");
    await form.locator('[name="message"]').fill("We need a website with an editable services list and a booking request form.");
    await form.locator('[name="budget"]').fill("60,000");
    await form.getByTestId("captcha").click();
    await form.getByRole("button", { name: /send/i }).click();
    await expect(form.getByText("Use a complete address, like https://example.com.")).toBeVisible();
    expect(sent).toHaveLength(0);

    await form.locator('[name="website"]').fill("https://example.com");
    await form.getByRole("button", { name: /send/i }).click();
    await expect(page.getByRole("heading", { name: "Inquiry sent." })).toBeVisible();
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ workflow: "project-inquiry", form_source: "contact-page", company: "Reyes Dental Clinic", existing_website: "https://example.com", budget: "60,000 PHP" });
    expect(sent[0].services).toContain("Custom CMS");
    expect(sent[0].services).toContain("Business website");
  });
});

test.describe("review (footer dialog)", () => {
  test("opens from the footer, requires permission to publish, and sends once verified", async ({ page }) => {
    await mockCaptcha(page);
    const sent = await mockWeb3Forms(page);
    await page.goto("/about/");
    await page.locator("footer").getByRole("button", { name: "Leave a Review" }).click();
    const dialog = page.getByRole("dialog", { name: "Leave a review" });
    await expect(dialog).toBeVisible();
    const form = dialog.locator("form#review");
    await form.locator('[name="name"]').fill(person.name);
    await form.locator('[name="email"]').fill(person.email);
    await form.locator('[name="service"]').selectOption({ index: 1 });
    await form.locator('input[name="rating"][value="5"]').check({ force: true });
    await form.locator('[name="message"]').fill("Clear communication, careful work and a site that is easy to update.");
    await form.getByTestId("captcha").click();
    await form.getByRole("button", { name: "Send review" }).click();
    await expect(form.getByText("Confirm that the review may be displayed publicly.")).toBeVisible();
    expect(sent).toHaveLength(0);

    await form.locator('input[name="permission"]').check({ force: true });
    await form.getByRole("button", { name: "Send review" }).click();
    await expect(dialog.getByRole("heading", { name: "Review sent." })).toBeVisible();
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ workflow: "review", name: person.name });
    expect(sent[0].subject).toContain("review");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
});

test.describe("analytics after a successful message", () => {
  test.use({ consent: "granted", analyticsHost: true });
  test("records that a form was sent, and nothing the visitor typed", async ({ page }) => {
    await mockGoogleTag(page);
    await mockCaptcha(page);
    await mockWeb3Forms(page);
    await page.goto("/");
    const form = await fillQuick(page);
    await form.getByTestId("captcha").click();
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("heading", { name: "Message sent." })).toBeVisible();
    const layer = await dataLayer(page);
    const named = (name: string) => layer.filter((entry) => entry[0] === "event" && entry[1] === name);
    // Starting the form is reported once, as intent; the success only after the provider confirmed delivery.
    expect(named("contact_form_start").map((entry) => entry[2])).toEqual([{ form_source: "home-quick", form_type: "quick-contact", send_to: "G-11E1T1HREX" }]);
    expect(named("contact_submission_success").map((entry) => entry[2])).toEqual([{ form_source: "home-quick", form_type: "quick-contact", send_to: "G-11E1T1HREX" }]);
    expect(layer.findIndex((entry) => entry[1] === "contact_form_start")).toBeLessThan(layer.findIndex((entry) => entry[1] === "contact_submission_success"));
    const everything = JSON.stringify(layer);
    for (const secret of [person.name, person.email, "ana.reyes", person.message, "e2e-captcha-token"]) expect(everything).not.toContain(secret);
  });

  test("a message the provider rejects is never reported as sent", async ({ page }) => {
    await mockGoogleTag(page);
    await mockCaptcha(page);
    await mockWeb3Forms(page, { status: 400, body: { success: false, message: "Invalid" } });
    await page.goto("/");
    const form = await fillQuick(page);
    await form.getByTestId("captcha").click();
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(form.getByRole("button", { name: "Send message" })).toBeEnabled();
    await page.waitForTimeout(500);
    const layer = await dataLayer(page);
    expect(layer.filter((entry) => entry[1] === "contact_submission_success")).toHaveLength(0);
    expect(layer.filter((entry) => entry[1] === "contact_form_start")).toHaveLength(1);
  });
});
