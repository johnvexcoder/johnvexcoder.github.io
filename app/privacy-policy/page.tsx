import type { Metadata } from "next";
import "@/styles/pages.css";
import A from "@/components/ui/A";
import Crumbs from "@/components/ui/Crumbs";
import JsonLd from "@/components/ui/JsonLd";
import { legal } from "@/lib/legal";
import { profile } from "@/lib/content";
import { breadcrumbSchema, graph, pageMetadata, webPageSchema } from "@/lib/seo";

const title = "Privacy Policy — J0hnvexcoder";
const description = "How the J0hnvexcoder portfolio handles contact and review submissions, optional Google Analytics, spam protection and the preferences stored in your browser.";
const trail = [
  { name: "Home", path: "/" },
  { name: "Privacy Policy", path: "/privacy-policy/" },
];

export const metadata: Metadata = pageMetadata({ title, description, path: "/privacy-policy/" });

const sections = [
  ["who", "Who runs this site"],
  ["visit", "When you only visit"],
  ["forms", "When you send a form"],
  ["analytics", "Optional analytics"],
  ["storage", "What is stored in your browser"],
  ["providers", "Services this site relies on"],
  ["keeping", "How long information is kept"],
  ["choices", "Your choices and requests"],
  ["changes", "Changes to this policy"],
] as const;

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd json={graph({ ...webPageSchema({ path: "/privacy-policy/", name: title, description }), dateModified: legal.effectiveIso }, breadcrumbSchema(trail))} />
      <header className="page-head">
        <div className="wrap">
          <Crumbs trail={trail} />
          <h1>Privacy Policy</h1>
          <p className="lede">This page describes what this website actually does with information: what it collects, when, who processes it, and what you can decide. It is written to match how the site is built.</p>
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
          <section aria-labelledby="who">
            <h2 id="who">Who runs this site</h2>
            <p>
              This is the personal portfolio of {profile.name}, an independent freelance web developer in {profile.location}, who publishes work as {profile.alias}. I am the person responsible for the site and for the information sent through it.
            </p>
            <p>
              For any privacy question or request, write to <a href={`mailto:${profile.email}`}>{profile.email}</a>.
            </p>
          </section>

          <section aria-labelledby="visit">
            <h2 id="visit">When you only visit</h2>
            <p>You can read every page without giving any information and without accepting analytics. The site has no accounts, no advertising and no newsletter.</p>
            <p>
              The pages are static files served by GitHub Pages. Like any web host, GitHub receives technical request data such as your IP address when your browser loads a page. That processing is carried out by GitHub under its own privacy statement; I do not receive those server logs.
            </p>
            <p>Fonts, icons and images are served from this site itself. No third-party font or tag service is loaded when a page opens.</p>
          </section>

          <section aria-labelledby="forms">
            <h2 id="forms">When you send a form</h2>
            <p>There are three forms: the quick message on the homepage, the project inquiry on the Contact page, and the review form opened from the footer. Each one sends only what you type into it.</p>
            <div className="doc__scroll">
              <table className="doc__table">
                <thead>
                  <tr>
                    <th scope="col">Form</th>
                    <th scope="col">What it sends</th>
                    <th scope="col">Why</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Quick message</th>
                    <td>Name, email address, message.</td>
                    <td>To read your question and reply.</td>
                  </tr>
                  <tr>
                    <th scope="row">Project inquiry</th>
                    <td>Name, email address, selected services and project description. Optional: company, existing website, budget and currency, timeline, other requirements.</td>
                    <td>To understand the project and reply with next steps.</td>
                  </tr>
                  <tr>
                    <th scope="row">Review</th>
                    <td>Name, email address (not published), the project or service, a rating, the review text and your permission to display it. Optional: company or profession, project link.</td>
                    <td>To read your feedback and decide whether to display it on the site.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              Submissions are delivered to my email inbox by <strong>Web3Forms</strong>, a form-delivery service. Before a form is sent, <strong>hCaptcha</strong> checks that the sender is a person. hCaptcha loads only when you start filling in a form, and at that point it receives technical data from your browser, such as your IP address and how the challenge was completed.
            </p>
            <p>Please do not put passwords, payment details, government identification numbers or other sensitive information into any form. They are not needed to start a conversation.</p>
            <p>A review is never published automatically. I read each one first, and a review shown on the site may have the name shortened.</p>
          </section>

          <section aria-labelledby="analytics">
            <h2 id="analytics">Optional analytics</h2>
            <p>
              This site can use <strong>Google Analytics 4</strong> to count page views and a small set of interactions, such as opening a project or pressing a contact button. It is off until you choose <strong>Accept Analytics</strong>. If you choose <strong>Decline Analytics</strong>, or do nothing, the Google Analytics script is not loaded, no analytics request is made and no analytics cookie is set.
            </p>
            <p>When analytics is on:</p>
            <ul>
              <li>Google sets first-party cookies on this site so it can tell visits apart. Their names begin with “j0portfolio_ga”.</li>
              <li>Page views are reported with the page path only, never with form contents or search text.</li>
              <li>Interaction events carry short labels such as a project or service identifier. Names, email addresses, phone numbers and messages are never sent to analytics.</li>
              <li>Advertising features, ad personalisation and Google signals are switched off in the site’s configuration.</li>
            </ul>
            <p>
              You can change your mind at any time with <strong>Privacy Settings</strong> in the footer. Withdrawing consent stops analytics and removes the analytics cookies this site set.
            </p>
          </section>

          <section aria-labelledby="storage">
            <h2 id="storage">What is stored in your browser</h2>
            <p>A few small values are kept in your own browser so the site can remember your preferences. They are not sent to me.</p>
            <div className="doc__scroll">
              <table className="doc__table">
                <thead>
                  <tr>
                    <th scope="col">Stored value</th>
                    <th scope="col">Purpose</th>
                    <th scope="col">Lasts</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Analytics choice</th>
                    <td>Remembers whether you accepted or declined analytics, so the question is not repeated.</td>
                    <td>Until you change it or clear site data.</td>
                  </tr>
                  <tr>
                    <th scope="row">Reduced animation</th>
                    <td>Stored only if you turn on “Reduce animation on this site” under Accessibility in the footer, so the choice is kept between visits.</td>
                    <td>Until you turn it off or clear site data.</td>
                  </tr>
                  <tr>
                    <th scope="row">Introduction marker</th>
                    <td>Notes that the homepage introduction has already played in this browser session.</td>
                    <td>Until the tab or browser session ends.</td>
                  </tr>
                  <tr>
                    <th scope="row">Analytics cookies</th>
                    <td>Set by Google Analytics only after you accept analytics.</td>
                    <td>Set by Google Analytics; removed when you withdraw consent.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              The Smart Expense demo linked from the Projects section keeps the sample entries you type in your browser only. Other project demos open on their own addresses and are separate websites.
            </p>
          </section>

          <section aria-labelledby="providers">
            <h2 id="providers">Services this site relies on</h2>
            <p>These providers process information on their own systems, which may be located outside the Philippines. Each has its own privacy terms.</p>
            <ul>
              <li>
                <strong>GitHub Pages</strong> hosts the site.{" "}
                <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" {...ext}>
                  GitHub privacy statement
                </a>
              </li>
              <li>
                <strong>Web3Forms</strong> delivers form submissions to my inbox.{" "}
                <a href="https://web3forms.com/privacy" {...ext}>
                  Web3Forms privacy policy
                </a>
              </li>
              <li>
                <strong>hCaptcha</strong> protects the forms from automated spam.{" "}
                <a href="https://www.hcaptcha.com/privacy" {...ext}>
                  hCaptcha privacy policy
                </a>
              </li>
              <li>
                <strong>Google Analytics 4</strong>, only with your consent.{" "}
                <a href="https://policies.google.com/privacy" {...ext}>
                  Google privacy policy
                </a>
              </li>
              <li>My email provider, where delivered submissions arrive.</li>
            </ul>
            <p>I do not sell information sent through this site or share it for advertising.</p>
          </section>

          <section aria-labelledby="keeping">
            <h2 id="keeping">How long information is kept</h2>
            <p>Messages and inquiries stay in my email inbox for as long as they are needed to reply, to carry out any work we agree on, and to keep a record of that work. There is no automatic deletion schedule. You can ask me to delete your message at any time, as described below.</p>
            <p>The providers listed above keep their own records for the periods set out in their policies.</p>
          </section>

          <section aria-labelledby="choices">
            <h2 id="choices">Your choices and requests</h2>
            <ul>
              <li>Accept or decline analytics, and change that choice at any time, in Privacy Settings in the footer.</li>
              <li>Reduce animation with Accessibility in the footer. If your device is already set to reduce motion, the site follows that setting without you doing anything.</li>
              <li>
                Ask what I hold from a message you sent, ask for it to be corrected or deleted, or withdraw permission to publish a review, by writing to <a href={`mailto:${profile.email}`}>{profile.email}</a>.
              </li>
            </ul>
            <p>I will answer requests personally. Depending on where you live, data-protection law may give you further rights; this page does not limit them.</p>
          </section>

          <section aria-labelledby="changes">
            <h2 id="changes">Changes to this policy</h2>
            <p>If the site changes how it handles information, this page is updated and the effective date above changes with it.</p>
            <p>
              See also the <A href="/terms-and-conditions/">Terms &amp; Conditions</A>.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
