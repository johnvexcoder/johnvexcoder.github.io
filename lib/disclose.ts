import { motionAllowed } from "@/lib/motion";

/**
 * Hover-to-preview, click-to-lock behaviour for native <details data-disclose>.
 * - A mouse resting on a record opens it; moving away from the list closes it again.
 * - Clicking (or Enter/Space, or a tap) locks it open; clicking again closes it.
 * - Escape closes hover previews without moving the pointer.
 * Without JavaScript the elements stay ordinary details/summary disclosures.
 *
 * Two rules keep the list steady under the pointer:
 * - Only real pointer movement counts. When the page scrolls or a record resizes, the browser reports the
 *   pointer as "entering" whatever slid beneath it; reacting to that opened records nobody pointed at.
 * - A preview above the pointer stays open until the pointer leaves the list. Closing it would pull the
 *   record being pointed at out from under the pointer. Previews below it close at once.
 */
const SELECTOR = "details[data-disclose]";
const OPEN_MS = 220;
const CLOSE_MS = 160;
const INTENT = 110;
const GRACE = 140;

const panelOf = (details: HTMLDetailsElement) => details.querySelector<HTMLElement>(":scope > :not(summary)");
const easing = () => getComputedStyle(document.documentElement).getPropertyValue("--ease-out").trim() || "ease-out";

/** Opens or closes with a height animation; interrupting one mid-way continues from where it is. */
function setOpen(details: HTMLDetailsElement, open: boolean) {
  const panel = panelOf(details);
  if (!panel || !motionAllowed() || typeof panel.animate !== "function") {
    details.open = open;
    delete details.dataset.closing;
    return;
  }
  const live = getComputedStyle(panel);
  const from = details.open
    ? { height: `${panel.getBoundingClientRect().height}px`, paddingTop: live.paddingTop, paddingBottom: live.paddingBottom, opacity: live.opacity }
    : { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: "0" };
  for (const animation of panel.getAnimations()) animation.cancel();
  delete details.dataset.closing;

  if (open) {
    details.open = true;
    const rest = getComputedStyle(panel);
    const to = { height: `${panel.getBoundingClientRect().height}px`, paddingTop: rest.paddingTop, paddingBottom: rest.paddingBottom, opacity: "1" };
    panel.animate([from, to], { duration: OPEN_MS, easing: easing() });
    return;
  }
  if (!details.open) return;
  details.dataset.closing = "";
  const animation = panel.animate([from, { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: "0" }], { duration: CLOSE_MS, easing: easing() });
  animation.onfinish = () => {
    details.open = false;
    delete details.dataset.closing;
  };
}

export function initDisclosures() {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  let hovered: HTMLDetailsElement | null = null;
  /** Records currently open by hover alone. */
  const peeks = new Set<HTMLDetailsElement>();
  let timer = 0;
  let lastX = NaN;
  let lastY = NaN;

  const endPeek = (details: HTMLDetailsElement) => {
    peeks.delete(details);
    delete details.dataset.peek;
    if (details.dataset.locked === undefined) setOpen(details, false);
  };
  const endAll = () => [...peeks].forEach(endPeek);
  /** Ends the previews that can close without moving the pointed-at record: the ones below it. */
  const endBelow = (current: HTMLDetailsElement) => {
    for (const other of [...peeks]) {
      if (other !== current && current.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING) endPeek(other);
    }
  };
  const startPeek = (details: HTMLDetailsElement) => {
    if (!details.isConnected || details.dataset.locked !== undefined || details.dataset.held !== undefined) return;
    endBelow(details);
    peeks.add(details);
    details.dataset.peek = "";
    setOpen(details, true);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !fine.matches) return;
    if (event.clientX === lastX && event.clientY === lastY) return;
    lastX = event.clientX;
    lastY = event.clientY;
    const target = event.target as Element | null;
    const next = target?.closest?.<HTMLDetailsElement>(SELECTOR) ?? null;
    if (next === hovered) return;
    hovered?.removeAttribute("data-held");
    hovered = next;
    window.clearTimeout(timer);
    if (!next) {
      // Between two records of the same list the pointer has not left it yet.
      const inList = [...peeks].some((peek) => peek.parentElement?.contains(target));
      if (!inList) timer = window.setTimeout(endAll, GRACE);
      return;
    }
    if (peeks.has(next) || next.dataset.locked !== undefined || (next.open && next.dataset.closing === undefined)) {
      // Already open, by preview or by choice: nothing to open, and only previews below it close.
      endBelow(next);
      return;
    }
    // Moving straight from one record to the next switches at once; arriving from outside waits a moment for intent.
    if (peeks.size) startPeek(next);
    else timer = window.setTimeout(() => hovered === next && startPeek(next), INTENT);
  };
  const onLeave = () => {
    hovered?.removeAttribute("data-held");
    hovered = null;
    lastX = lastY = NaN;
    window.clearTimeout(timer);
    timer = window.setTimeout(endAll, GRACE);
  };
  const onClick = (event: MouseEvent) => {
    const summary = (event.target as Element | null)?.closest?.("summary");
    const details = summary?.parentElement as HTMLDetailsElement | null | undefined;
    if (!details?.matches(SELECTOR)) return;
    event.preventDefault();
    window.clearTimeout(timer);
    const previewing = peeks.has(details);
    if (previewing) {
      peeks.delete(details);
      delete details.dataset.peek;
    }
    if (!previewing && details.open && details.dataset.closing === undefined) {
      // Locked (or opened before the script ran): close, and stay closed until the pointer leaves.
      delete details.dataset.locked;
      if (hovered === details) details.dataset.held = "";
      setOpen(details, false);
      return;
    }
    details.dataset.locked = "";
    if (!details.open || details.dataset.closing !== undefined) setOpen(details, true);
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !peeks.size) return;
    if (hovered && peeks.has(hovered)) hovered.dataset.held = "";
    endAll();
  };

  document.addEventListener("pointermove", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("pointermove", onMove);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    document.removeEventListener("click", onClick);
    document.removeEventListener("keydown", onKey);
  };
}
