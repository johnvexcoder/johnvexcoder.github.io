import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Picture from "@/components/ui/Picture";
import { profile } from "@/lib/content";
import { HeroBack, HeroFront } from "./HeroScene";

const current = profile.experience.find((e) => e.current);

/**
 * The homepage hero. The photograph stands at the horizontal centre of the hero on every screen;
 * the headline is split around the head ("From interface" · figure · "to infrastructure."),
 * the copy and actions sit at one side and the facts at the other, and the world in HeroScene
 * is built around the figure. Copy, photograph and links are plain HTML and need no JavaScript.
 */
export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__inner" data-watch data-draw-group data-intro-wait data-draw-delay="0.05">
        <h1 id="hero-title" className="hero__title">
          <span className="hero__t hero__t--a">
            <span className="hero__word">From interface</span>
            <i className="hero__run" aria-hidden="true" data-ambient />
          </span>{" "}
          <span className="hero__t hero__t--b">
            <i className="hero__run" aria-hidden="true" data-ambient />
            <span className="hero__word">to infrastructure.</span>
          </span>
        </h1>

        <div className="hero__stage">
          <HeroBack />
          <div className="hero__figure">
            <Picture id="person/portrait" alt="John Angelo De Joya, in a dark suit, holding an open laptop" sizes="(max-width: 639px) 84vw, (max-width: 1023px) 58vw, 480px" priority />
          </div>
          <HeroFront />
        </div>

        <div className="hero__lead">
          <p className="hero__lede">I&rsquo;m John Angelo De Joya. I design and build websites, full-stack applications and the Linux systems they run on.</p>
          <div className="actions">
            <Link href="/contact/" className="btn btn--primary" data-ev="service_inquiry_click" data-ev-service_id="overview" data-ev-location="hero">
              Start a project
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/projects/" className="btn btn--ghost">
              See the projects
            </Link>
          </div>
        </div>

        <div className="hero__facts">
          <p className="hero__role">
            Freelance full-stack web developer <span>in Bulacan, Philippines</span>
          </p>
          {current && (
            <p className="hero__now">
              <span className="hero__pulse" aria-hidden="true" data-ambient />
              Current client: {current.place.replace(/\s*\(client\)$/, "")}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
