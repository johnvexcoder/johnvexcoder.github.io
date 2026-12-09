"use client";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";

export type Tech = { name: string; icon: string };
type Selected = { name: string; icon: string; key: string } | null;

/**
 * Two rows of technology marks moving in opposite directions. The rows cannot be dragged or scrolled.
 * Selecting a mark shows its name in a fixed label between the rows, so it stays readable while the mark moves on.
 * Each row is one tab stop; arrow keys move between marks and the row holds still while it has keyboard focus.
 */
export default function Marquee({ top, bottom }: { top: Tech[]; bottom: Tech[] }) {
  const [selected, setSelected] = useState<Selected>(null);
  const keyboard = useRef(false);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event: globalThis.KeyboardEvent) => event.key === "Escape" && setSelected(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selected]);
  useEffect(() => {
    const key = () => void (keyboard.current = true);
    const pointer = () => void (keyboard.current = false);
    document.addEventListener("keydown", key, true);
    document.addEventListener("pointerdown", pointer, true);
    return () => {
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("pointerdown", pointer, true);
    };
  }, []);

  const toggle = useCallback((tech: Tech, key: string) => setSelected((current) => (current?.key === key ? null : { ...tech, key })), []);

  return (
    <div className="marquee" data-watch>
      <Row items={top} direction="left" label="Technologies, first row" selected={selected} toggle={toggle} keyboard={keyboard} />
      <div className="marquee__label" role="status" aria-live="polite">
        {selected && (
          <span className="marquee__chip">
            <img src={selected.icon} alt="" width={20} height={20} />
            {selected.name}
            <button type="button" aria-label={`Dismiss ${selected.name}`} onClick={() => setSelected(null)}>
              <X size={14} aria-hidden="true" />
            </button>
          </span>
        )}
      </div>
      <Row items={bottom} direction="right" label="Technologies, second row" selected={selected} toggle={toggle} keyboard={keyboard} />
    </div>
  );
}

type RowProps = { items: Tech[]; direction: "left" | "right"; label: string; selected: Selected; toggle(tech: Tech, key: string): void; keyboard: { current: boolean } };

function Row({ items, direction, label, selected, toggle, keyboard }: RowProps) {
  const [active, setActive] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);

  /** Holds the row still and nudges it so the focused mark is inside the visible area. */
  const reveal = (button: HTMLElement) => {
    const frame = row.current;
    const strip = track.current;
    if (!frame || !strip || !keyboard.current) return;
    frame.dataset.held = "";
    const outer = frame.getBoundingClientRect();
    const inner = button.getBoundingClientRect();
    const current = parseFloat(strip.style.translate || "0") || 0;
    let shift = 0;
    if (inner.left < outer.left + 56) shift = outer.left + 56 - inner.left;
    else if (inner.right > outer.right - 56) shift = outer.right - 56 - inner.right;
    if (shift) strip.style.translate = `${current + shift}px`;
  };
  const release = () => {
    if (row.current) delete row.current.dataset.held;
    if (track.current) track.current.style.translate = "";
  };

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : event.key === "Home" ? -active : event.key === "End" ? items.length - 1 - active : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + items.length) % items.length;
    setActive(next);
    track.current?.querySelector<HTMLElement>(`[data-index="${next}"]`)?.focus();
  };

  const cell = (tech: Tech, index: number, copy: boolean) => {
    const key = `${direction}-${copy ? "b" : "a"}-${index}`;
    return (
      <li key={key} aria-hidden={copy || undefined}>
        <button
          type="button"
          className="marquee__item"
          data-index={copy ? undefined : index}
          tabIndex={!copy && index === active ? 0 : -1}
          aria-pressed={selected?.key === key}
          onClick={() => toggle(tech, key)}
          onFocus={copy ? undefined : (event) => { setActive(index); reveal(event.currentTarget); }}
        >
          <img src={tech.icon} alt="" width={34} height={34} loading="lazy" decoding="async" draggable={false} />
          <span className="sr-only">{tech.name}</span>
        </button>
      </li>
    );
  };

  return (
    <div className="marquee__row" data-dir={direction} ref={row} role="group" aria-label={`${label}. Use the arrow keys to move between technologies.`} onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && release()}>
      <ul className="marquee__track" ref={track} data-ambient onKeyDown={onKeyDown}>
        {items.map((tech, index) => cell(tech, index, false))}
        {items.map((tech, index) => cell(tech, index, true))}
      </ul>
    </div>
  );
}
