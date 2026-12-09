import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { contactHref, site } from "@/lib/site";

type Props = { title?: string; text?: string; label?: string; serviceId?: string; location?: string };

/** The last decision on a page. One amber action; the service pages pass their own id so Contact opens preselected. */
export default function ClosingCta({ title = site.closing, text, label = "Start a project", serviceId, location = "closing" }: Props) {
  return (
    <section className="closing" aria-labelledby="closing-title" data-watch>
      <div className="wrap closing__inner">
        <svg className="closing__traces" viewBox="0 0 1180 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M0 60H240l30 30h160" />
            <path d="M0 200H180l34-34h120" />
            <path d="M1180 44H960l-36 36H800" />
            <path d="M1180 214H1010l-30-30H860" />
          </g>
          <g fill="none" strokeWidth="1.5">
            <path className="closing__signal" data-ambient pathLength={1} d="M0 60H240l30 30h160" />
            <path className="closing__signal" data-ambient pathLength={1} d="M1180 214H1010l-30-30H860" style={{ animationDelay: "2.6s" }} />
          </g>
        </svg>
        <h2 id="closing-title">{title}</h2>
        {text && <p className="lede">{text}</p>}
        <div className="actions">
          <Link href={contactHref(serviceId)} className="btn btn--primary" data-ev="service_inquiry_click" data-ev-service_id={serviceId ?? "overview"} data-ev-location={location}>
            {label}
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <a className="link" href="mailto:johnangelodejoya@gmail.com" data-ev="contact_email_click" data-ev-location={location}>
            johnangelodejoya@gmail.com
          </a>
        </div>
      </div>
    </section>
  );
}
