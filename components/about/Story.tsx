import type { CSSProperties } from "react";
import { about, profile } from "@/lib/content";

/**
 * The name, taken apart. Three segments of one word, each tied to what it stands for.
 * A signal passes under the segments in turn and lifts the matching explanation.
 */
export default function Story() {
  const segments = ["J0hn", "vex", "coder"];
  return (
    <div className="story" data-watch>
      <p className="story__word" role="img" aria-label={profile.alias}>
        {segments.map((segment, index) => (
          <span key={segment} aria-hidden="true" style={{ "--i": index } as CSSProperties} data-ambient>
            {segment}
          </span>
        ))}
      </p>
      <ol className="story__parts">
        {about.story.map((part, index) => (
          <li key={part.part} style={{ "--i": index } as CSSProperties} data-ambient>
            <h3>
              <b>{part.part}</b>
              <span>{part.title}</span>
            </h3>
            <p>{part.copy}</p>
          </li>
        ))}
      </ol>
      <p className="story__sum">Three parts, one identity. {profile.alias} is the name everything here is published under.</p>
    </div>
  );
}
