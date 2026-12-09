import Head from "@/components/ui/Head";
import { profile } from "@/lib/content";

/** The four areas of work, in the order a request travels: from the screen down to operations. */
export default function Layers() {
  return (
    <section className="section section--tight" aria-labelledby="layers-title">
      <div className="wrap">
        <Head label="One developer, the whole path" title="Each layer is built with the next one in mind." id="layers-title" split>
          <p>
            A page that looks finished still depends on the application logic, the server and the upkeep behind it. I work across all four, which keeps decisions consistent and hand-offs short.
          </p>
        </Head>
        <ol className="layers">
          {profile.capabilities.map((area, index) => (
            <li key={area.id} className="layers__item" data-reveal>
              <p className="layers__step">
                <span aria-hidden="true">{index + 1}</span>
                {area.label}
              </p>
              <h3>{area.title}</h3>
              <p className="layers__copy">{area.copy}</p>
              <p className="layers__tech">{area.tech.join(", ")}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
