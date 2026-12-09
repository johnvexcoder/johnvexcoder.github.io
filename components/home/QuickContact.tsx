import { ArrowUpRight } from "lucide-react";
import A from "@/components/ui/A";
import QuickForm from "@/components/forms/QuickForm";
import { contactChannels } from "@/lib/site";

const direct = contactChannels.filter((c) => ["email", "whatsapp", "telegram"].includes(c.id));

export default function QuickContact() {
  return (
    <section className="section" aria-labelledby="quick-title" id="message">
      <div className="wrap quick">
        <div className="quick__intro">
          <p className="trace" data-watch>
            <span className="label">Quick message</span>
            <i aria-hidden="true" />
          </p>
          <h2 id="quick-title">Have a question first? Ask it here.</h2>
          <p className="lede">A short note is enough to start. For a project with scope, budget and timing, the full contact form asks the questions I would ask anyway.</p>
          <A href="/contact/" className="link">
            Open the full project form
            <ArrowUpRight size={16} aria-hidden="true" />
          </A>
          <ul className="quick__direct">
            {direct.map((channel) => (
              <li key={channel.id}>
                <span>{channel.label}</span>
                <a
                  href={channel.href}
                  {...(channel.id === "email"
                    ? { "data-ev": "contact_email_click", "data-ev-location": "home-quick" }
                    : { target: "_blank", rel: "noopener noreferrer", "data-ev": "contact_social_click", "data-ev-network": channel.id, "data-ev-location": "home-quick" })}
                >
                  {channel.text}
                  {channel.id !== "email" && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="quick__form card">
          <QuickForm />
        </div>
      </div>
    </section>
  );
}
