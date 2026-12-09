import type { Metadata } from "next";
import "@/styles/scene.css";
import "@/styles/projects.css";
import "@/styles/profile.css";
import "@/styles/home.css";
import Hero from "@/components/home/Hero";
import Marquee from "@/components/home/Marquee";
import Layers from "@/components/home/Layers";
import ServicesIndex from "@/components/home/ServicesIndex";
import Featured from "@/components/home/Featured";
import Experience from "@/components/home/Experience";
import Homelab from "@/components/home/Homelab";
import Person from "@/components/home/Person";
import Testimonials from "@/components/home/Testimonials";
import QuickContact from "@/components/home/QuickContact";
import ClosingCta from "@/components/shell/ClosingCta";
import Head from "@/components/ui/Head";
import JsonLd from "@/components/ui/JsonLd";
import { largest, marqueeRows, skillIcon, testimonials } from "@/lib/content";
import { graph, pageMetadata, personSchema, refs, webPageSchema, websiteSchema } from "@/lib/seo";

const title = "Freelance Web Developer Philippines | J0hnvexcoder";
const description =
  "John Angelo De Joya (J0hnvexcoder) is a freelance full-stack web developer in Bulacan, Philippines, building websites, web applications and the Linux systems behind them.";

export const metadata: Metadata = pageMetadata({ title, description, path: "/", card: "home" });

const tech = (names: string[]) => names.map((name) => ({ name, icon: skillIcon(name)! }));
const reviews = testimonials.map((review) => ({ ...review, avatar: largest(review.avatar).src }));

export default function HomePage() {
  return (
    <>
      <JsonLd json={graph(websiteSchema(description), personSchema(), { ...webPageSchema({ path: "/", name: title, description }), about: refs.person, mainEntity: refs.person })} />
      <Hero />
      <section className="section--marquee" aria-labelledby="tech-title">
        <h2 id="tech-title" className="sr-only">
          Technologies and tools
        </h2>
        <Marquee top={tech(marqueeRows.top)} bottom={tech(marqueeRows.bottom)} />
      </section>
      <Layers />
      <ServicesIndex />
      <Featured />
      <Experience />
      <Homelab />
      <Person />
      <section className="section section--raised section--reviews" aria-labelledby="reviews-title">
        <div className="wrap">
          <Head label="Shared feedback" title="What people said about my work." id="reviews-title" />
        </div>
        <Testimonials reviews={reviews} />
      </section>
      <QuickContact />
      <ClosingCta text="Tell me what you need built, fixed or moved. I reply by email." />
    </>
  );
}
