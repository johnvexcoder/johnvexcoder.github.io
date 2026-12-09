"use client";
import { useState, useSyncExternalStore } from "react";
import { LoaderCircle, Send } from "lucide-react";
import { inquiryCurrencies, inquiryServices, inquiryTimelines, resolveService, validateInquiry, type Values } from "@/lib/validation";
import Captcha from "./Captcha";
import Field from "./Field";
import { FormPrivacy, FormStatus, FormSuccess, Honeypot } from "./FormStatus";
import { useSubmission } from "./useSubmission";

const text = (v: Values, key: string) => String(v[key] ?? "").trim();
const label = (id: string) => inquiryServices.find((s) => s.id === id)?.label ?? id;
const noSubscription = () => () => {};

function toFields(v: Values) {
  const chosen = (Array.isArray(v.services) ? v.services : []).filter((id) => resolveService(id));
  const budget = text(v, "budget");
  return {
    name: text(v, "name"),
    email: text(v, "email"),
    company: text(v, "company"),
    existing_website: text(v, "website"),
    services: chosen.map(label).join(", "),
    message: text(v, "message"),
    budget: budget ? `${budget} ${text(v, "currency")}`.trim() : "",
    timeline: text(v, "timeline"),
    additional_requirements: text(v, "requirements"),
  };
}

/** Full project inquiry. Service pages link here with ?service=<id>, which preselects that project type. */
export default function InquiryForm() {
  const { captcha, ...form } = useSubmission({ workflow: "project-inquiry", validate: validateInquiry, toFields, source: "contact-page" });
  // Only a known service id is accepted from the URL; anything else is ignored.
  const preselected = useSyncExternalStore(
    noSubscription,
    () => resolveService(new URLSearchParams(window.location.search).get("service")),
    () => null,
  );
  // null until the visitor changes the selection: until then the service named in the URL stands.
  const [picked, setPicked] = useState<string[] | null>(null);
  const selected = picked ?? (preselected ? [preselected] : []);

  if (form.status === "sent")
    return (
      <FormSuccess
        title="Inquiry sent."
        text="Thanks — your project details reached my inbox. I'll reply to the email address you gave."
        again="Send another inquiry"
        onAgain={() => {
          setPicked([]);
          form.restart();
        }}
      />
    );
  const sending = form.status === "sending";
  const toggle = (id: string) => {
    form.clear("services");
    setPicked(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  };

  return (
    <form id="inquiry" className="form form--inquiry" noValidate onSubmit={form.onSubmit} onFocus={form.activate} aria-label="Project inquiry">
      <fieldset className="form__group" aria-describedby={form.errors.services ? "inquiry-services-error" : "inquiry-services-hint"}>
        <legend>What do you need?</legend>
        <p className="field__hint" id="inquiry-services-hint">
          Choose one or more.{preselected && picked === null ? ` ${label(preselected)} is selected from the page you came from.` : ""}
        </p>
        <div className="choices">
          {inquiryServices.map((service) => (
            <label key={service.id} className="choice">
              <input type="checkbox" name="services" value={service.id} checked={selected.includes(service.id)} onChange={() => toggle(service.id)} />
              <span>{service.label}</span>
            </label>
          ))}
        </div>
        {form.errors.services && (
          <p className="field__error" id="inquiry-services-error">
            {form.errors.services}
          </p>
        )}
      </fieldset>

      <fieldset className="form__group">
        <legend>About you</legend>
        <div className="form__row">
          <Field id="inquiry-name" label="Name" error={form.errors.name}>
            {(aria) => <input {...aria} name="name" type="text" autoComplete="name" maxLength={100} required onInput={() => form.clear("name")} />}
          </Field>
          <Field id="inquiry-email" label="Email" error={form.errors.email}>
            {(aria) => <input {...aria} name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} maxLength={254} required onInput={() => form.clear("email")} />}
          </Field>
        </div>
        <div className="form__row">
          <Field id="inquiry-company" label="Company or organization" optional error={form.errors.company}>
            {(aria) => <input {...aria} name="company" type="text" autoComplete="organization" maxLength={120} onInput={() => form.clear("company")} />}
          </Field>
          <Field id="inquiry-website" label="Existing website" optional error={form.errors.website}>
            {(aria) => <input {...aria} name="website" type="url" inputMode="url" autoComplete="url" spellCheck={false} placeholder="https://" maxLength={2048} onInput={() => form.clear("website")} />}
          </Field>
        </div>
      </fieldset>

      <fieldset className="form__group">
        <legend>The project</legend>
        <Field id="inquiry-message" label="What should it do?" hint="Goals, pages or features, who will use it, and anything that already exists." error={form.errors.message}>
          {(aria) => <textarea {...aria} name="message" rows={6} maxLength={10000} required onInput={() => form.clear("message")} />}
        </Field>
        <div className="form__row form__row--three">
          <Field id="inquiry-budget" label="Budget" optional error={form.errors.budget}>
            {(aria) => <input {...aria} name="budget" type="text" inputMode="text" maxLength={100} autoComplete="off" onInput={() => form.clear("budget")} />}
          </Field>
          <Field id="inquiry-currency" label="Currency" optional>
            {(aria) => (
              <select {...aria} name="currency" defaultValue="PHP">
                {inquiryCurrencies.map((code) => (
                  <option key={code}>{code}</option>
                ))}
              </select>
            )}
          </Field>
          <Field id="inquiry-timeline" label="Timeline" optional>
            {(aria) => (
              <select {...aria} name="timeline" defaultValue="">
                <option value="">Not decided</option>
                {inquiryTimelines.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            )}
          </Field>
        </div>
        <Field id="inquiry-requirements" label="Other requirements" optional hint="Integrations, hosting, content, deadlines or access I should know about." error={form.errors.requirements}>
          {(aria) => <textarea {...aria} name="requirements" rows={3} maxLength={5000} onInput={() => form.clear("requirements")} />}
        </Field>
      </fieldset>

      <Honeypot />
      <Captcha ref={captcha} id="inquiry-captcha" active={form.active} onToken={form.setToken} error={form.errors.captcha} />
      <FormStatus status={form.status} message={form.message} />
      <button type="submit" className="btn btn--primary" disabled={sending}>
        {sending ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Send size={17} aria-hidden="true" />}
        {sending ? "Sending…" : "Send inquiry"}
      </button>
      <FormPrivacy />
    </form>
  );
}
