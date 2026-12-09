"use client";
import { useRef, useState, type KeyboardEvent } from "react";

export type SkillCategory = { id: string; name: string; items: { name: string; icon: string | null }[] };

/** Categorized inventory with accessible tabs. Names are always printed beside their marks. */
export default function Skills({ categories }: { categories: SkillCategory[] }) {
  const [active, setActive] = useState(categories[0].id);
  const tabs = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: KeyboardEvent) => {
    const index = categories.findIndex((c) => c.id === active);
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? (index + 1) % categories.length
      : event.key === "ArrowLeft" || event.key === "ArrowUp" ? (index - 1 + categories.length) % categories.length
      : event.key === "Home" ? 0
      : event.key === "End" ? categories.length - 1
      : -1;
    if (next < 0) return;
    event.preventDefault();
    setActive(categories[next].id);
    tabs.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div className="skills">
      <div className="skills__tabs" role="tablist" aria-label="Skill categories" ref={tabs} onKeyDown={onKeyDown}>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            role="tab"
            id={`skills-tab-${category.id}`}
            aria-selected={category.id === active}
            aria-controls={`skills-panel-${category.id}`}
            tabIndex={category.id === active ? 0 : -1}
            onClick={() => setActive(category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>
      {categories.map((category) => (
        <div key={category.id} className="skills__panel" role="tabpanel" id={`skills-panel-${category.id}`} aria-labelledby={`skills-tab-${category.id}`} hidden={category.id !== active} tabIndex={0}>
          <ul className="skills__grid">
            {category.items.map((item, index) => (
              <li key={item.name} style={{ animationDelay: `${index * 22}ms` }}>
                {item.icon ? <img src={item.icon} alt="" width={22} height={22} loading="lazy" decoding="async" /> : <span className="skills__dot" aria-hidden="true" />}
                {item.name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
