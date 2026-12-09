import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import "@/styles/pages.css";
import "@/styles/profile.css";
import "@/styles/about.css";
import ClosingCta from "@/components/shell/ClosingCta";
import Crumbs from "@/components/ui/Crumbs";
import Head from "@/components/ui/Head";
import JsonLd from "@/components/ui/JsonLd";
import Picture from "@/components/ui/Picture";
import Story from "@/components/about/Story";
import { Learning, Qualifications } from "@/components/home/Person";
import Timeline from "@/components/home/Timeline";
import { about, profile } from "@/lib/content";
import { contactHref, site } from "@/lib/site";
import { breadcrumbSchema, graph, pageMetadata, personSchema, refs, webPageSchema } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

const title = "John Angelo De Joya (J0hnvexcoder) | Web Developer, Bulacan";
const description = "John Angelo De Joya (J0hnvexcoder, Johnvexcoder) is a freelance full-stack web developer in Bulacan, Philippines. Experience, training and the story behind the name.";
const trail = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about/" },
];

export const metadata: Metadata = pageMetadata({ title, description, path: "/about/", card: "about", type: "profile" });

export default function AboutPage() {
  return (
    <>
      <JsonLd json={graph({ ...webPageSchema({ path: "/about/", name: title, description, type: "ProfilePage" }), mainEntity: refs.person, primaryImageOfPage: { "@id": absoluteUrl("/#photo") } }, breadcrumbSchema(trail), personSchema())} />
      <header className="page-head">
        <div className="wrap page-split">
          <div className="page-split__copy">
            <Crumbs trail={trail} />
            <h1>{about.heading}</h1>
            <p className="lede">{about.lead}</p>
            <ul className="page-head__facts about-facts">
              <li>{profile.location}</li>
              <li>{profile.timezone}</li>
              <li>{profile.experience.filter((role) => role.current).length} current roles</li>
            </ul>
            <div className="actions">
              <Link href={contactHref()} className="btn btn--primary" data-ev="service_inquiry_click" data-ev-service_id="overview" data-ev-location="about-hero">
                Start a project
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
              <a className="btn btn--ghost" href={site.resume.href} download={site.resume.fileName} data-ev="resume_download" data-ev-location="about-hero">
                <Download size={17} aria-hidden="true" />
                Download résumé
                <span className="sr-only"> (PDF)</span>
              </a>
            </div>
          </div>
          <figure className="page-split__art about-photo">
            <Picture id="person/desk" alt="John Angelo De Joya at his desk, working on a ThinkPad" sizes="(max-width: 940px) 92vw, 540px" priority maxWidth={1280} />
            <svg viewBox="0 0 540 440" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <path d="M0 70V24a24 24 0 0124-24h60" />
              <path d="M540 370v46a24 24 0 01-24 24h-60" />
            </svg>
          </figure>
        </div>
      </header>

      <section className="section section--tight" aria-labelledby="story-title">
        <div className="wrap">
          <Head label="The name" title="John, Vex and Coder." id="story-title" split>
            <p>The handle is three things about me joined into one word. None of it is a certification or a title; it is where the work comes from.</p>
          </Head>
          <Story />
        </div>
      </section>

      <section className="section section--raised" aria-labelledby="path-title">
        <div className="wrap about-path">
          <div>
            <p className="trace" data-watch>
              <span className="label">How I got here</span>
              <i aria-hidden="true" />
            </p>
            <h2 id="path-title">{site.tagline}</h2>
          </div>
          <div className="about-path__copy" data-reveal>
            <p>{about.path}</p>
            <p>{about.now}</p>
            <h3>Independent work</h3>
            <ul className="tags">
              {about.independentWork.map((item) => (
                <li key={item} className="tag">
                  {item}
                </li>
              ))}
            </ul>
            <p className="about-note">{about.securityNote}</p>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="career-title">
        <div className="wrap about-career">
          <header>
            <p className="trace" data-watch>
              <span className="label">Experience</span>
              <i aria-hidden="true" />
            </p>
            <h2 id="career-title">Every role, newest first.</h2>
            <p className="lede">Client engagements, portfolio builds and earlier work, listed as they happened. Roles marked current are ongoing.</p>
            <a className="link" href={site.resume.href} download={site.resume.fileName} data-ev="resume_download" data-ev-location="about-career">
              <Download size={16} aria-hidden="true" />
              Résumé as a PDF
            </a>
          </header>
          <Timeline roles={profile.experience} />
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="record-title">
        <div className="wrap">
          <h2 id="record-title" className="sr-only">
            Education, achievements and training
          </h2>
          <div className="about-record card" data-reveal>
            <div>
              <h3>Education and achievements</h3>
              <p className="about-record__note">Formal qualifications and awards.</p>
              <Qualifications />
            </div>
            <div>
              <h3>Continuous learning</h3>
              <p className="about-record__note">Technical training and coursework. Open a record for what it covered.</p>
              <Learning />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="next-title">
        <div className="wrap">
          <Head label="In the workshop" title="What I am building next." id="next-title" split>
            <p>Personal products that are planned or in development. None of them is released, so there is nothing to try yet.</p>
          </Head>
          <ul className="cols-3">
            {profile.concepts.map((concept) => (
              <li key={concept.name} className="about-concept card" data-reveal>
                <p className="tag tag--kind">{concept.stage}</p>
                <h3>{concept.name}</h3>
                <p>{concept.description}</p>
                <ul className="tags">
                  {concept.capabilities.map((item) => (
                    <li key={item} className="tag">
                      {item}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="away-title">
        <div className="wrap about-away">
          <figure className="about-away__photo" data-reveal>
            <Picture id="person/djing" alt="John Angelo De Joya behind a DJ controller" sizes="(max-width: 860px) 92vw, 560px" maxWidth={1280} />
          </figure>
          <div>
            <p className="trace" data-watch>
              <span className="label">Away from the keyboard</span>
              <i aria-hidden="true" />
            </p>
            <h2 id="away-title">Music, food and quiet time.</h2>
            <p className="lede">{about.away}</p>
          </div>
        </div>
      </section>

      <ClosingCta location="about" />
    </>
  );
}
