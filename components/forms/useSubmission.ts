"use client";
import { useCallback, useRef, useState, type FormEvent } from "react";
import { submitForm, type Workflow } from "@/lib/forms";
import { getConsent, track } from "@/lib/analytics";
import type { Errors, Values } from "@/lib/validation";
import type { CaptchaHandle } from "./Captcha";

type Status = "idle" | "sending" | "sent" | "failed";
type Options = {
  workflow: Workflow;
  validate(values: Values): Errors;
  /** Turns the raw form values into the fields sent to the provider. */
  toFields(values: Values): Record<string, string>;
  source: string;
};

const read = (form: HTMLFormElement): Values => {
  const data = new FormData(form);
  const values: Values = {};
  for (const key of new Set(data.keys())) {
    const all = data.getAll(key).filter((v): v is string => typeof v === "string");
    values[key] = key === "services" ? all : all[0];
  }
  return values;
};

/**
 * Shared submit flow: validate, require verification, block duplicate sends,
 * and report success only after the provider confirms it. Entries survive every failure.
 */
export function useSubmission({ workflow, validate, toFields, source }: Options) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [token, setToken] = useState("");
  const [active, setActive] = useState(false);
  const captchaHandle = useRef<CaptchaHandle | null>(null);
  const inFlight = useRef(false);
  /** Callback ref for the verification widget, so the returned object carries no ref of its own. */
  const captcha = useCallback((handle: CaptchaHandle | null) => void (captchaHandle.current = handle), []);

  const started = useRef(false);
  /** First interaction with the form. Contact forms report it once as intent; nothing has been sent yet. */
  const activate = useCallback(() => {
    setActive(true);
    // Counted only once analytics is accepted, so a visitor who accepts later is still counted on their next focus.
    if (started.current || workflow === "review" || getConsent() !== "granted") return;
    started.current = true;
    track("contact_form_start", { form_source: source, form_type: workflow });
  }, [source, workflow]);

  const onSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (inFlight.current) return;
      const form = event.currentTarget;
      setActive(true);
      const values = read(form);
      const found = validate(values);
      if (!token) found.captcha = "Complete the verification before sending.";
      setErrors(found);
      const firstInvalid = Object.keys(found)[0];
      if (firstInvalid) {
        setStatus("idle");
        setMessage(`${Object.keys(found).length === 1 ? "One field needs" : `${Object.keys(found).length} fields need`} attention before this can be sent.`);
        const target = form.querySelector<HTMLElement>(`[name="${firstInvalid}"], #${CSS.escape(`${form.id}-${firstInvalid}`)}`);
        target?.focus({ preventScroll: false });
        return;
      }
      // Honeypot: a filled hidden field is never sent anywhere.
      if (values.botcheck || values.hp_field) {
        setStatus("failed");
        setMessage("The message was not accepted. Use email instead.");
        return;
      }
      inFlight.current = true;
      setStatus("sending");
      setMessage("");
      const result = await submitForm(workflow, { ...toFields(values), form_source: source }, token);
      inFlight.current = false;
      captchaHandle.current?.reset();
      setToken("");
      if (result.ok) {
        setStatus("sent");
        // Only after the provider confirms delivery: a click on the submit button is never reported as a success.
        if (workflow === "review") track("review_submitted");
        else track("contact_submission_success", { form_source: source, form_type: workflow });
        form.reset();
      } else {
        setStatus("failed");
        setMessage(result.message);
      }
    },
    [source, toFields, token, validate, workflow],
  );

  const clear = useCallback((name: string) => setErrors((current) => (current[name] ? { ...current, [name]: "" } : current)), []);
  const restart = useCallback(() => {
    setStatus("idle");
    setMessage("");
    setErrors({});
  }, []);

  return { status, errors, message, token, setToken, active, activate, captcha, onSubmit, clear, restart };
}
