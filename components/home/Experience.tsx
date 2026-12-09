import Head from "@/components/ui/Head";
import { profile, skillCategories, skillIcon } from "@/lib/content";
import Skills from "./Skills";
import Timeline from "./Timeline";

const categories = skillCategories.map((category) => ({ ...category, items: category.items.map((name) => ({ name, icon: skillIcon(name) })) }));

/** Skills beside the career timeline: the inventory stays in view while the roles scroll past on wide screens. */
export default function Experience() {
  return (
    <section className="section" aria-labelledby="experience-title">
      <div className="wrap">
        <Head label="Skills and experience" title="What I work with, and where I have used it." id="experience-title" split>
          <p>The tools are grouped by the job they do. The timeline lists every role, newest first, exactly as it happened.</p>
        </Head>
        <div className="xp">
          <div className="xp__skills">
            <h3 className="xp__title">Tools by category</h3>
            <Skills categories={categories} />
          </div>
          <div className="xp__career">
            <h3 className="xp__title">Work history</h3>
            <Timeline roles={profile.experience} />
          </div>
        </div>
      </div>
    </section>
  );
}
