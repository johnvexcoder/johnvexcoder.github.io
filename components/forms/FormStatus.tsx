import { CircleAlert, CircleCheck } from "lucide-react";
import A from "@/components/ui/A";

/** Live region for send results. Mounted from the start so screen readers announce changes. */
export function FormStatus({ status, message }: { status: string; message: string }) {
  return (
    <div className="form__status" role={status === "failed" ? "alert" : "status"} aria-live={status === "failed" ? "assertive" : "polite"}>
      {message && (
        <p className={status === "failed" ? "form__note form__note--error" : "form__note"}>
          <CircleAlert size={18} aria-hidden="true" />
          <span>
            {message}
            {status === "failed" && (
              <>
                {" "}
                <a href="mailto:johnangelodejoya@gmail.com">johnangelodejoya@gmail.com</a>
              </>
            )}
          </span>
        </p>
      )}
    </div>
  );
}

export function FormSuccess({ title, text, again, onAgain }: { title: string; text: string; again: string; onAgain(): void }) {
  return (
    <div className="form__success" role="status" tabIndex={-1} ref={(node) => node?.focus()}>
      <CircleCheck size={28} aria-hidden="true" />
      <h3>{title}</h3>
      <p>{text}</p>
      <button type="button" className="btn btn--ghost btn--small" onClick={onAgain}>
        {again}
      </button>
    </div>
  );
}

/** Hidden trap fields. Real visitors never see or reach them. */
export function Honeypot() {
  return (
    <div className="form__trap" aria-hidden="true">
      <label>
        Leave this field empty
        <input type="text" name="hp_field" tabIndex={-1} autoComplete="off" />
      </label>
      <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

/** Where the message goes, stated beside every send button. */
export function FormPrivacy() {
  return (
    <p className="form__privacy">
      Sent through Web3Forms with hCaptcha spam protection. How your details are handled is in the <A href="/privacy-policy/">Privacy Policy</A>.
    </p>
  );
}
