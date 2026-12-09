"use client";
import { LoaderCircle, Send, Star } from "lucide-react";
import { reviewServices, validateReview, type Values } from "@/lib/validation";
import Captcha from "./Captcha";
import Field from "./Field";
import { FormPrivacy, FormStatus, FormSuccess, Honeypot } from "./FormStatus";
import { useSubmission } from "./useSubmission";

const text = (v: Values, key: string) => String(v[key] ?? "").trim();
const toFields = (v: Values) => ({
  name: text(v, "name"),
  email: text(v, "email"),
  company_profession: text(v, "company"),
  project_service: text(v, "service"),
  rating: `${text(v, "rating")} out of 5 stars`,
  message: text(v, "message"),
  project_url: text(v, "projectUrl"),
  permission_to_publish: v.permission === "yes" ? "Yes" : "No",
});

/** Review submission. Nothing is published automatically: each review is read and approved first. */
export default function ReviewForm() {
  const { captcha, ...form } = useSubmission({ workflow: "review", validate: validateReview, toFields, source: "footer-review" });
  if (form.status === "sent")
    return <FormSuccess title="Review sent." text="Thank you. It reached my inbox and will be read before anything is published." again="Write another review" onAgain={form.restart} />;
  const sending = form.status === "sending";
  return (
    <form id="review" className="form" noValidate onSubmit={form.onSubmit} onFocus={form.activate} aria-label="Review">
      <div className="form__row">
        <Field id="review-name" label="Name" error={form.errors.name}>
          {(aria) => <input {...aria} name="name" type="text" autoComplete="name" maxLength={60} required onInput={() => form.clear("name")} />}
        </Field>
        <Field id="review-email" label="Email" hint="Not published." error={form.errors.email}>
          {(aria) => <input {...aria} name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} maxLength={254} required onInput={() => form.clear("email")} />}
        </Field>
      </div>
      <div className="form__row">
        <Field id="review-company" label="Company or profession" optional error={form.errors.company}>
          {(aria) => <input {...aria} name="company" type="text" autoComplete="organization-title" maxLength={80} onInput={() => form.clear("company")} />}
        </Field>
        <Field id="review-service" label="Project or service" error={form.errors.service}>
          {(aria) => (
            <select {...aria} name="service" defaultValue="" required onChange={() => form.clear("service")}>
              <option value="" disabled>
                Choose one
              </option>
              {reviewServices.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <fieldset className="form__group form__group--plain" aria-describedby={form.errors.rating ? "review-rating-error" : undefined}>
        <legend>Rating</legend>
        <div className="rating">
          {[5, 4, 3, 2, 1].map((value) => (
            <label key={value} className="rating__star">
              <input type="radio" name="rating" value={value} onChange={() => form.clear("rating")} />
              <Star size={26} aria-hidden="true" />
              <span className="sr-only">
                {value} {value === 1 ? "star" : "stars"}
              </span>
            </label>
          ))}
        </div>
        {form.errors.rating && (
          <p className="field__error" id="review-rating-error">
            {form.errors.rating}
          </p>
        )}
      </fieldset>
      <Field id="review-message" label="Your review" hint="20 to 600 characters." error={form.errors.message}>
        {(aria) => <textarea {...aria} name="message" rows={5} minLength={20} maxLength={600} required onInput={() => form.clear("message")} />}
      </Field>
      <Field id="review-url" label="Project link" optional error={form.errors.projectUrl}>
        {(aria) => <input {...aria} name="projectUrl" type="url" inputMode="url" spellCheck={false} placeholder="https://" maxLength={250} onInput={() => form.clear("projectUrl")} />}
      </Field>
      <div className={`field field--check${form.errors.permission ? " field--invalid" : ""}`}>
        <label className="choice choice--plain">
          <input type="checkbox" name="permission" value="yes" aria-describedby={form.errors.permission ? "review-permission-error" : undefined} onChange={() => form.clear("permission")} />
          <span>I give permission for this review to be displayed publicly on the J0hnvexcoder portfolio.</span>
        </label>
        {form.errors.permission && (
          <p className="field__error" id="review-permission-error">
            {form.errors.permission}
          </p>
        )}
      </div>
      <Honeypot />
      <Captcha ref={captcha} id="review-captcha" active={form.active} onToken={form.setToken} error={form.errors.captcha} />
      <FormStatus status={form.status} message={form.message} />
      <button type="submit" className="btn btn--primary" disabled={sending}>
        {sending ? <LoaderCircle size={18} className="spin" aria-hidden="true" /> : <Send size={17} aria-hidden="true" />}
        {sending ? "Sending…" : "Send review"}
      </button>
      <FormPrivacy />
    </form>
  );
}
