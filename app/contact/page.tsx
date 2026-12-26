import type { Metadata } from "next";
import { ArrowUpRight, Mail } from "lucide-react";
import "@/styles/pages.css";
import "@/styles/contact.css";
import A from "@/components/ui/A";
import Crumbs from "@/components/ui/Crumbs";
import JsonLd from "@/components/ui/JsonLd";
import InquiryForm from "@/components/forms/InquiryForm";
import { profile } from "@/lib/content";
import { businessProfile, contactChannels, serviceAreaList } from "@/lib/site";
import { breadcrumbSchema, graph, pageMetadata, refs, webPageSchema } from "@/lib/seo";

const title = "Hire a Web Developer in the Philippines | J0hnvexcoder";
const description = "Hire a freelance full-stack web developer in the Philippines. Send John Angelo De Joya your project scope, budget and timeline; remote clients welcome.";
const trail = [
  { name: "Home", path: "/" },
  { name: "Contact", path: "/contact/" },
];

export const metadata: Metadata = pageMetadata({ title, description, path: "/contact/", card: "contact" });

export default function ContactPage() {
  return (
    <>
      <JsonLd json={graph({ ...webPageSchema({ path: "/contact/", name: title, description, type: "ContactPage" }), about: refs.person }, breadcrumbSchema(trail))} />
      <header className="page-head page-head--short">
        <div className="wrap">
          <Crumbs trail={trail} />
          <h1>Tell me about the project.</h1>
          <p className="lede">Choose what you need and describe it in your own words. Budget, timeline and the rest are optional; send what you know and I will ask about anything missing. I work remotely from Bulacan, Philippines (UTC+8) with businesses in the Philippines and teams abroad.</p>
        </div>
      </header>
      <section className="section--list" aria-label="Project inquiry">
        <div className="wrap contact">
          <div className="contact__form">
            <InquiryForm />
          </div>
          <aside className="contact__side" aria-label="Other ways to reach me">
            <section aria-labelledby="after-title">
              <h2 id="after-title">After you send it</h2>
              <ol className="contact__steps">
                <li>Your inquiry is delivered to my inbox.</li>
                <li>I read it and reply to the email address you gave.</li>
                <li>We agree the scope together before any work starts.</li>
              </ol>
            </section>
            <section aria-labelledby="direct-title">
              <h2 id="direct-title">Or reach me directly</h2>
              <ul className="contact__channels">
                {contactChannels.map((channel) => (
                  <li key={channel.id}>
                    <a
                      href={channel.href}
                      {...(channel.id === "email"
                        ? { "data-ev": "contact_email_click", "data-ev-location": "contact-page" }
                        : { target: "_blank", rel: "noopener noreferrer", "data-ev": "contact_social_click", "data-ev-network": channel.id, "data-ev-location": "contact-page" })}
                    >
                      <span>{channel.label}</span>
                      <b>{channel.text}</b>
                      {channel.id === "email" ? <Mail size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />}
                      {channel.id !== "email" && <span className="sr-only"> (opens in a new tab)</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="where-title">
              <h2 id="where-title">Where I work</h2>
              <p>
                {profile.location}, {profile.timezone}. I work with clients in {serviceAreaList}, and remotely with businesses across the Philippines and teams abroad.
              </p>
              <p>
                You can also find me on Google Maps:{" "}
                <a href={businessProfile.href} target="_blank" rel="noopener noreferrer" data-ev="contact_social_click" data-ev-network="google-business-profile" data-ev-location="contact-page">
                  {businessProfile.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                .
              </p>
              <p>
                Not sure which service fits? <A href="/services/">Compare the services</A> first, or just describe the problem.
              </p>
            </section>
          </aside>
        </div>
      </section>
    </>
  );
}
