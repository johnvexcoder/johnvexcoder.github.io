"use client";
import { useEffect, useRef } from "react";

// Read geometry only when a tooltip is opened, keeping initial rendering unchanged.
function positionTooltip(element: HTMLElement) {
  const tooltip = element.querySelector<HTMLElement>(".skill-tooltip");
  if (!tooltip) return;
  const bounds = element.getBoundingClientRect();
  const center = bounds.left + bounds.width / 2;
  const half = tooltip.getBoundingClientRect().width / 2;
  const clamped = Math.max(12 + half, Math.min(innerWidth - 12 - half, center));
  element.style.setProperty("--skill-tooltip-offset", `${clamped - center}px`);
}

/**
 * One delegated listener for every standalone SkillIcon inside the parent
 * element, replacing a hydrated component (and state) per icon.
 */
export default function SkillIconController() {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const scope = marker.current?.parentElement;
    if (!scope) return;
    const icon = (target: EventTarget | null) =>
      target instanceof Element
        ? target.closest<HTMLButtonElement>("[data-skill-toggle]")
        : null;
    const unpin = (button: HTMLButtonElement | null) =>
      button?.setAttribute("aria-pressed", "false");
    const over = (event: PointerEvent) => {
      const button = icon(event.target);
      if (button && !button.contains(event.relatedTarget as Node | null))
        positionTooltip(button);
    };
    const focusIn = (event: FocusEvent) => {
      const button = icon(event.target);
      if (button) positionTooltip(button);
    };
    const click = (event: MouseEvent) => {
      const button = icon(event.target);
      if (!button) return;
      positionTooltip(button);
      button.setAttribute(
        "aria-pressed",
        String(button.getAttribute("aria-pressed") !== "true"),
      );
    };
    const focusOut = (event: FocusEvent) => unpin(icon(event.target));
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") unpin(icon(event.target));
    };
    scope.addEventListener("pointerover", over);
    scope.addEventListener("focusin", focusIn);
    scope.addEventListener("click", click);
    scope.addEventListener("focusout", focusOut);
    scope.addEventListener("keydown", key);
    return () => {
      scope.removeEventListener("pointerover", over);
      scope.removeEventListener("focusin", focusIn);
      scope.removeEventListener("click", click);
      scope.removeEventListener("focusout", focusOut);
      scope.removeEventListener("keydown", key);
    };
  }, []);
  return <span ref={marker} hidden />;
}
