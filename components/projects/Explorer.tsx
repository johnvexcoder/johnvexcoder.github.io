"use client";
import { useState, type ReactNode } from "react";
import { Search } from "lucide-react";

export type ExplorerItem = { id: string; category: string; kind: string; text: string; card: ReactNode };

/** Filters the full list in place. Every project stays a normal link in the HTML, filtered or not. */
export default function Explorer({ items, categories, kinds }: { items: ExplorerItem[]; categories: string[]; kinds: string[] }) {
  const [category, setCategory] = useState("All");
  const [kind, setKind] = useState("All");
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const matches = (item: ExplorerItem) => (category === "All" || item.category === category) && (kind === "All" || item.kind === kind) && (!needle || item.text.includes(needle));
  const count = items.filter(matches).length;
  const filtered = category !== "All" || kind !== "All" || needle !== "";
  const reset = () => {
    setCategory("All");
    setKind("All");
    setQuery("");
  };

  const group = (legend: string, options: string[], value: string, set: (next: string) => void) => (
    <fieldset className="explore__group">
      <legend>{legend}</legend>
      {["All", ...options].map((option) => (
        <button key={option} type="button" aria-pressed={value === option} onClick={() => set(option)}>
          {option}
        </button>
      ))}
    </fieldset>
  );

  return (
    <div className="explore">
      <div className="explore__bar">
        <div className="explore__search">
          <label htmlFor="project-search">Search projects</label>
          <div>
            <Search size={17} aria-hidden="true" />
            <input id="project-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, technology or type" autoComplete="off" spellCheck={false} />
          </div>
        </div>
        {group("Category", categories, category, setCategory)}
        {group("Kind of work", kinds, kind, setKind)}
      </div>
      <p className="explore__count" role="status" aria-live="polite">
        {count === items.length ? `All ${items.length} projects` : `${count} of ${items.length} projects`}
        {filtered && (
          <button type="button" onClick={reset}>
            Clear filters
          </button>
        )}
      </p>
      <ul className="pgrid">
        {items.map((item) => (
          <li key={item.id} hidden={!matches(item)}>
            {item.card}
          </li>
        ))}
      </ul>
      {count === 0 && (
        <div className="explore__empty">
          <p>No project matches that combination.</p>
          <button type="button" className="btn btn--ghost btn--small" onClick={reset}>
            Show all projects
          </button>
        </div>
      )}
    </div>
  );
}
