import type { ReactNode } from "react";

/** Remounts on every navigation, which replays the short page-entry transition. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
