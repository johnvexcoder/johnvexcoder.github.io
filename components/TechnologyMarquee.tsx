"use client";
import { skills } from "@/lib/content";
import SkillIcon from "./SkillIcon";
import MarqueeMotion from "./MarqueeMotion";

export default function TechnologyMarquee({
  direction,
}: {
  direction: "left" | "right";
}) {
  const trackName = direction === "right" ? "Top" : "Bottom";
  let index = 0;
  return (
    <div className="technology-marquee" data-direction={direction}>
      <MarqueeMotion direction={direction} />
      <span id={`marquee-guide-${direction}`} className="sr-only">
        Use Enter or Space on the track to keep it still. Arrow keys explore the
        tools.
      </span>
      <div
        className="marquee-window"
        role="region"
        tabIndex={0}
        aria-label={`${trackName} technology track`}
        aria-describedby={`marquee-guide-${direction}`}
      >
        <div className="marquee-track">
          <div className="marquee-half marquee-live">
            {Object.entries(skills).map(([category, names]) => (
              <div className="marquee-category" key={category}>
                <span>{category} ·</span>
                {names.map((name) => (
                  <SkillIcon
                    key={name}
                    name={name}
                    managed
                    tabIndex={index++ === 0 ? 0 : -1}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
