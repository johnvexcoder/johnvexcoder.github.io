import type { Metadata } from "next";
import "@/styles/pages.css";
import A from "@/components/ui/A";
import Crumbs from "@/components/ui/Crumbs";
import JsonLd from "@/components/ui/JsonLd";
import { legal } from "@/lib/legal";
import { profile } from "@/lib/content";
import { breadcrumbSchema, graph, pageMetadata, webPageSchema } from "@/lib/seo";

const title = "Terms & Conditions — J0hnvexcoder";
const description = "Terms for using the J0hnvexcoder portfolio: what the site is for, project previews and demos, intellectual property, contact and review forms, and external links.";
const trail = [
  { name: "Home", path: "/" },
  { name: "Terms & Conditions", path: "/terms-and-conditions/" },
];

export const metadata: Metadata = pageMetadata({ title, description, path: "/terms-and-conditions/" });

const sections = [
  ["purpose", "What this site is"],
  ["projects", "Projects, previews and demos"],
  ["ownership", "Who owns what"],
  ["forms", "Using the contact and review forms"],
  ["engagement", "An inquiry is not an engagement"],
  ["links", "Links to other sites"],
  ["accuracy", "Accuracy and availability"],
  ["updates", "Changes and contact"],
] as const;

export default function TermsPage() {
  return (
    <>
      <JsonLd json={graph({ ...webPageSchema({ path: "/terms-and-conditions/", name: title, description }), dateModified: legal.effectiveIso }, breadcrumbSchema(trail))} />
      <header className="page-head">
        <div className="wrap">
          <Crumbs trail={trail} />
          <h1>Terms &amp; Conditions</h1>
          <p className="lede">These terms cover the use of this portfolio website. They are about the site itself; any paid work is governed by what we agree in writing for that project.</p>
          <ul className="page-head__facts">
            <li>
              Effective <time dateTime={legal.effectiveIso}>{legal.effective}</time>
            </li>
          </ul>
        </div>
      </header>
      <div className="wrap doc">
        <nav className="doc__toc" aria-label="On this page">
          <p>On this page</p>
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <div className="doc__body">
          <section aria-labelledby="purpose">
            <h2 id="purpose">What this site is</h2>
            <p>
              This is the portfolio of {profile.name}, publishing as {profile.alias}. It presents my services, projects, experience and ways to contact me. Its content is information about my work. It is not an offer that can be accepted by using the site, and it is not professional advice for your particular situation.
            </p>
            <p>By using the site you agree to use it lawfully and in line with these terms.</p>
          </section>

          <section aria-labelledby="projects">
            <h2 id="projects">Projects, previews and demos</h2>
            <p>Each project is labelled as what it is: client work, a personal or open-source project, or a concept or demonstration. Please read those labels as part of the project.</p>
            <ul>
              <li>Concept and demonstration projects use fictional businesses, sample data and simulated behaviour. They do not take real orders, bookings or payments, and they are not evidence of live operations.</li>
              <li>Unofficial concept projects are practice work. They are not affiliated with, endorsed by or commissioned by the brands they reference.</li>
              <li>Diagrams shown in place of screenshots are conceptual illustrations, not live readings from a running system.</li>
              <li>Live demos open on their own addresses. They may change or become unavailable, and anything you enter into a demo is handled by that demo, not by this site.</li>
            </ul>
          </section>

          <section aria-labelledby="ownership">
            <h2 id="ownership">Who owns what</h2>
            <p>Unless stated otherwise, the design, text, illustrations, diagrams and code of this website are my own work, and the photographs of me are mine. Please do not copy or republish them as your own. Linking to any page and quoting short passages with credit is welcome.</p>
            <p>Client projects, their names, content and branding belong to the respective clients and are shown as examples of work. Technology names and logos belong to their owners and are used only to identify the tools involved; their use does not imply endorsement.</p>
            <p>Open-source projects are available under the licence stated in each project’s own repository, which applies instead of this section for that code.</p>
          </section>

          <section aria-labelledby="forms">
            <h2 id="forms">Using the contact and review forms</h2>
            <p>The forms are for genuine questions, project inquiries and honest feedback. When you use them, please:</p>
            <ul>
              <li>give accurate details and an email address you can be reached at;</li>
              <li>do not send spam, advertising, automated submissions or abusive, unlawful or misleading content;</li>
              <li>do not attempt to get around the spam protection or interfere with the site;</li>
              <li>do not include passwords, payment details or other sensitive information.</li>
            </ul>
            <p>A review should describe your own experience of working with me. I decide whether a review is published, may shorten the name shown, and will remove a published review if you ask. Submissions that break these rules may be ignored or deleted.</p>
            <p>
              How submitted information is handled is described in the <A href="/privacy-policy/">Privacy Policy</A>.
            </p>
          </section>

          <section aria-labelledby="engagement">
            <h2 id="engagement">An inquiry is not an engagement</h2>
            <p>Sending a message or an inquiry starts a conversation. It does not create a contract, reserve my time or commit either of us to anything. The service pages describe the kinds of work I do; they are not a fixed package, price or delivery promise.</p>
            <p>Work begins only after we have agreed its scope, deliverables, schedule, fees and other terms directly. Those agreed terms govern that project.</p>
          </section>

          <section aria-labelledby="links">
            <h2 id="links">Links to other sites</h2>
            <p>The site links to project demos, source repositories, social profiles and the services it relies on. Those sites are run by others or operate separately, and their own terms and privacy policies apply. I am not responsible for their content or availability.</p>
          </section>

          <section aria-labelledby="accuracy">
            <h2 id="accuracy">Accuracy and availability</h2>
            <p>I keep the information here accurate and up to date, and I correct mistakes when I find them or they are pointed out. Even so, the site is provided as general information, without a guarantee that every detail is complete or current, or that the site will always be available.</p>
            <p>Nothing in these terms removes any right you have under the law that applies to you.</p>
          </section>

          <section aria-labelledby="updates">
            <h2 id="updates">Changes and contact</h2>
            <p>These terms may be updated when the site changes. The effective date above shows the current version.</p>
            <p>
              Questions about these terms can be sent to <a href={`mailto:${profile.email}`}>{profile.email}</a>.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
