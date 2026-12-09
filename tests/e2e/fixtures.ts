import { test as base, expect, type Page } from "@playwright/test";

type Options = {
  /** Analytics choice already stored when the page opens; null means a first visit. */
  consent: "granted" | "denied" | null;
  /** Lets analytics start on the test host. The real site only measures on its production address. */
  analyticsHost: boolean;
  /** Plays the first-visit homepage introduction instead of skipping it. */
  intro: boolean;
};
type Fixtures = Options & {
  /** Every request the page tried to make to another host. All of them are blocked. */
  external: string[];
};

/**
 * No test ever reaches a real third party: requests to any other host are recorded and aborted, so a
 * form submission, analytics hit or verification call can only succeed where a test mocks it.
 */
export const test = base.extend<Fixtures>({
  consent: ["denied", { option: true }],
  analyticsHost: [false, { option: true }],
  intro: [false, { option: true }],
  external: [
    async ({ context, baseURL, consent, analyticsHost, intro }, use) => {
      const origin = new URL(baseURL!).origin;
      const seen: string[] = [];
      await context.route(
        (url) => /^https?:$/.test(url.protocol) && url.origin !== origin,
        (route) => {
          seen.push(route.request().url());
          return route.abort();
        },
      );
      await context.addInitScript(
        ([choice, host, playIntro]) => {
          // Once per tab, so a choice made during the test survives a reload.
          if (sessionStorage.getItem("e2e-ready")) return;
          sessionStorage.setItem("e2e-ready", "1");
          if (choice) localStorage.setItem("j0hnvexcoder-analytics-consent", choice as string);
          if (host) sessionStorage.setItem("j0-analytics-e2e", "1");
          if (!playIntro) sessionStorage.setItem("j0-intro", "1");
        },
        [consent, analyticsHost, intro] as const,
      );
      await use(seen);
    },
    { auto: true },
  ],
});
export { expect };

export const isDesktop = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;

/** Stands in for hCaptcha: the widget becomes one button that hands the form a test token. */
export async function mockCaptcha(page: Page, token = "e2e-captcha-token") {
  await page.route(/https:\/\/(js\.)?hcaptcha\.com\/1\/api\.js/, (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `(() => {
        let last = "";
        window.hcaptcha = {
          render(el, options) {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = "Verify (test)";
            button.dataset.testid = "captcha";
            button.style.cssText = "padding:10px 14px;border-radius:8px;border:1px solid #76b7ff;background:#152031;color:#e6ecf5;font:inherit";
            button.addEventListener("click", () => { last = ${JSON.stringify(token)}; options.callback(last); });
            el.appendChild(button);
            return "widget-1";
          },
          getResponse: () => last, getRespKey: () => "", reset() { last = ""; }, remove() {}, execute() {}, close() {}, setData() {},
        };
        const ready = new URL(document.currentScript.src).searchParams.get("onload");
        if (ready && typeof window[ready] === "function") window[ready]();
      })();`,
    }),
  );
}

export type Sent = Record<string, string>;
const parseMultipart = (body: string): Sent => Object.fromEntries([...body.matchAll(/name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g)].map(([, key, value]) => [key, value]));

/** Stands in for Web3Forms and records what each submission contained. */
export async function mockWeb3Forms(page: Page, reply: { status?: number; body?: unknown; delay?: number; fail?: boolean } = {}) {
  const sent: Sent[] = [];
  await page.route("https://api.web3forms.com/submit", async (route) => {
    sent.push(parseMultipart(route.request().postData() ?? ""));
    if (reply.delay) await new Promise((done) => setTimeout(done, reply.delay));
    if (reply.fail) return route.abort("connectionreset");
    return route.fulfill({ status: reply.status ?? 200, contentType: "application/json", body: JSON.stringify(reply.body ?? { success: true, message: "Email sent successfully!" }) });
  });
  return sent;
}

/** Stands in for the Google tag: an empty script, so the page's own data layer can be inspected. */
export async function mockGoogleTag(page: Page) {
  const requests: string[] = [];
  await page.route(/https:\/\/www\.googletagmanager\.com\/gtag\/js/, (route) => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: "text/javascript", body: "/* test stand-in */" });
  });
  return requests;
}

export const dataLayer = (page: Page) => page.evaluate(() => ((window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? []).map((entry) => Array.from(entry)));

/** CSS and Web Animations currently advancing inside a part of the page. */
export const running = (page: Page, selector = "html") =>
  page.evaluate(
    (scope) =>
      document.getAnimations().filter((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        return animation.playState === "running" && !!target?.closest(scope);
      }).length,
    selector,
  );
