import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import "@/styles/pages.css";
import "@/styles/lost.css";
import A from "@/components/ui/A";

export const metadata: Metadata = {
  title: { absolute: "Page not found — J0hnvexcoder" },
  description: "This address does not lead to a page on the J0hnvexcoder portfolio.",
  robots: { index: false, follow: true },
};

/** 404 "Signal Lost": the trace runs out before it reaches a page. */
export default function NotFound() {
  return (
    <section className="lost" aria-labelledby="lost-title">
      <div className="wrap lost__inner">
        <svg className="lost__scene" viewBox="0 0 720 240" aria-hidden="true" focusable="false" data-watch>
          <path className="lost__wire" d="M92 120H196l28-36H318" />
          <path className="lost__wire lost__wire--dead" d="M402 84H496l28 36H628" />
          <path className="lost__sig" d="M92 120H196l28-36H318" pathLength={1} data-ambient />
          <g className="lost__spark" data-ambient>
            <path d="M326 84h8M340 76l5-6M340 92l5 6" />
          </g>
          <g className="lost__node">
            <rect x="20" y="92" width="72" height="56" rx="10" />
            <circle cx="56" cy="120" r="6" />
          </g>
          <g className="lost__node lost__node--missing">
            <rect x="628" y="92" width="72" height="56" rx="10" />
            <path d="M652 108l24 24M676 108l-24 24" />
          </g>
          <text className="lost__code" x="360" y="176" textAnchor="middle">
            404
          </text>
        </svg>
        <p className="lost__label">Error 404</p>
        <h1 id="lost-title">Signal lost.</h1>
        <p className="lede">This address does not lead to a page on this site. It may have moved, or the link may be mistyped.</p>
        <div className="actions">
          <A href="/" className="btn btn--primary">
            Back to the homepage
            <ArrowUpRight size={18} aria-hidden="true" />
          </A>
          <A href="/projects/" className="btn btn--ghost">
            Browse projects
          </A>
        </div>
        <ul className="lost__links">
          <li>
            <A href="/services/">Services</A>
          </li>
          <li>
            <A href="/about/">About</A>
          </li>
          <li>
            <A href="/contact/">Contact</A>
          </li>
        </ul>
      </div>
    </section>
  );
}
