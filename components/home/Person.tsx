import { ArrowUpRight } from "lucide-react";
import A from "@/components/ui/A";
import Picture from "@/components/ui/Picture";
import { about, profile } from "@/lib/content";
import { site } from "@/lib/site";

/** Expandable training records, shared by the homepage and the About page. */
/** Training records. Hovering previews a record, clicking locks it open (see lib/disclose.ts). */
export function Learning() {
  return (
    <div className="learn">
      {profile.learning.map((record) => (
        <details key={record.period} data-disclose>
          <summary>
            <span className="learn__period">{record.period}</span>
            <span className="learn__focus">{record.focus}</span>
            <span className="learn__provider">{record.provider}</span>
          </summary>
          <div className="learn__body">
            <p>
              <span className="tag">{record.category}</span>
            </p>
            <p>{record.description}</p>
            <ul className="tags" aria-label="Topics covered">
              {record.skills.map((skill) => (
                <li key={skill} className="tag">
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        </details>
      ))}
    </div>
  );
}

export function Qualifications() {
  return (
    <ul className="quals">
      {about.qualifications.map((item) => (
        <li key={item.title}>
          <span className="quals__kind">{item.kind}</span>
          <span className="quals__title">{item.title}</span>
          <span className="quals__period">{item.period}</span>
        </li>
      ))}
    </ul>
  );
}

/** Homepage About section: identity, education and achievements, and continuous learning as one composition. */
export default function Person() {
  return (
    <section className="section" aria-labelledby="person-title">
      <div className="wrap person">
        <div className="person__photo" data-reveal>
          <Picture id="person/desk" alt="John Angelo De Joya working at his desk" sizes="(max-width: 860px) 88vw, 400px" maxWidth={768} />
        </div>
        <div className="person__identity">
          <p className="trace" data-watch>
            <span className="label">The person behind the build</span>
            <i aria-hidden="true" />
          </p>
          <h2 id="person-title">{site.tagline}</h2>
          <p className="lede">{about.lead}</p>
          <p className="person__path">{about.path}</p>
          <ul className="person__values" aria-label="What I aim for in every build">
            {about.values.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
          <A href="/about/" className="link">
            More about me
            <ArrowUpRight size={16} aria-hidden="true" />
          </A>
        </div>
        <div className="person__record card" data-reveal>
          <div className="person__col">
            <h3>Education and achievements</h3>
            <p className="person__note">Formal qualifications and awards.</p>
            <Qualifications />
          </div>
          <div className="person__col">
            <h3>Continuous learning</h3>
            <p className="person__note">Technical training and coursework. Open a record for what it covered.</p>
            <Learning />
          </div>
        </div>
      </div>
    </section>
  );
}
