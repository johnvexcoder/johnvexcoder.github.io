"use client";
import { LoaderCircle, Send } from "lucide-react";
import { validateQuick, type Values } from "@/lib/validation";
import Captcha from "./Captcha";
import Field from "./Field";
import { FormPrivacy, FormStatus, FormSuccess, Honeypot } from "./FormStatus";
import { useSubmission } from "./useSubmission";

const toFields = (v: Values) => ({ name: String(v.name ?? "").trim(), email: String(v.email ?? "").trim(), message: String(v.message ?? "").trim() });

/** Three-field message form on the homepage. Larger projects are pointed to the full Contact form. */
export default function QuickForm() {
  const { captcha, ...form } = useSubmission({ workflow: "quick-contact", validate: validateQuick, toFields, source: "home-quick" });
  if (form.status === "sent")
    return <FormSuccess title="Message sent." text="Thanks — it reached my inbox. I'll reply to the email address you gave." again="Send another message" onAgain={form.restart} />;
  const sending = form.status === "sending";
  return (
    <form id="quick" className="form" noValidate onSubmit={form.onSubmit} onFocus={form.activate} aria-label="Quick message">
      <div className="form__row">
        <Field id="quick-name" label="Name" error={form.errors.name}>
          {(aria) => <input {...aria} name="name" type="text" autoComplete="name" maxLength={100} required onInput={() => form.clear("name")} />}
        </Field>
        <Field id="quick-email" label="Email" error={form.errors.email}>
          {(aria) => <input {...aria} name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} maxLength={254} required onInput={() => form.clear("email")} />}
        </Field>
      </div>
      <Field id="quick-message" label="Message" error={form.errors.message}>
        {(aria) => <textarea {...aria} name="message" rows={4} maxLength={5000} required onInput={() => form.clear("message")} />}
      </Field>
      <Honeypot />
      <Captcha ref={captcha} id="quick-captcha" active={form.active} onToken={form.setToken} error={form.errors.captcha} />
      <FormStatus status={form.status} message={form.message} />
      <button type="submit" className="btn btn--primary" disabled={sending}>
        {sending ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Send size={17} aria-hidden="true" />}
        {sending ? "Sending…" : "Send message"}
      </button>
      <FormPrivacy />
    </form>
  );
}
