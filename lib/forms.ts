import { integrations } from "./site";
import { interpretResponse } from "./validation";

export type Workflow = "quick-contact" | "project-inquiry" | "review";
export type SubmitResult = { ok: true } | { ok: false; message: string };

const subjects: Record<Workflow, string> = {
  "quick-contact": "New message — J0hnvexcoder portfolio",
  "project-inquiry": "New project inquiry — J0hnvexcoder portfolio",
  review: "New review awaiting approval — J0hnvexcoder portfolio",
};

/**
 * Sends one submission to Web3Forms. hCaptcha is verified by the provider, not here.
 * A lost response is never retried automatically: the send may already have been accepted.
 */
export async function submitForm(workflow: Workflow, fields: Record<string, string>, captchaToken: string): Promise<SubmitResult> {
  if (!captchaToken) return { ok: false, message: "Complete the verification before sending." };
  const payload = new FormData();
  for (const [key, value] of Object.entries(fields)) if (value) payload.set(key, value);
  payload.set("access_key", integrations.web3formsAccessKey);
  payload.set("h-captcha-response", captchaToken);
  payload.set("from_name", "J0hnvexcoder Portfolio");
  payload.set("subject", subjects[workflow]);
  payload.set("workflow", workflow);
  if (fields.email) payload.set("replyto", fields.email);
  try {
    const response = await fetch(integrations.web3formsEndpoint, {
      method: "POST", body: payload, headers: { Accept: "application/json" }, redirect: "error", signal: AbortSignal.timeout(25000),
    });
    const body: unknown = (response.headers.get("content-type") || "").includes("json") ? await response.json() : null;
    return interpretResponse(response.status, body);
  } catch {
    return { ok: false, message: "The message could not be confirmed as sent. Your entries are still here — check your connection before sending again, or use email." };
  }
}
