"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { loadGsap, gsapReady } from "@/lib/gsap";
import { subscribeMotion } from "@/lib/motion";
import { initDisclosures } from "@/lib/disclose";
import { track, trackPageView, subscribeConsent } from "@/lib/analytics";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
let context: { revert(): void } | null = null;
let observer: IntersectionObserver | null = null;
/** Entrance observers for the current page; disconnected whenever the page is choreographed again. */
let entrances: IntersectionObserver[] = [];

/**
 * Calls `enter` once per element when its top edge rises past `line` (a fraction of the viewport height
 * from the top), with everything that crossed in the same frame together. Elements already above that line
 * (a page opened part-way down) enter at once, so nothing stays hidden. Same start lines as before
 * ("top 90%", "top 88%"), without ScrollTrigger's plugin or its measuring of every element.
 */
function onEnterOnce<T extends Element>(targets: T[], line: number, enter: (batch: T[]) => void) {
  if (!targets.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      const batch: T[] = [];
      for (const entry of entries) {
        // The observed root is the viewport shortened to the start line, so its bottom edge is that line.
        const limit = entry.rootBounds?.bottom ?? window.innerHeight * line;
        if (entry.boundingClientRect.top < limit) {
          io.unobserve(entry.target);
          batch.push(entry.target as T);
        }
      }
      if (batch.length) enter(batch);
    },
    { rootMargin: `0px 0px -${Math.round((1 - line) * 100)}% 0px` },
  );
  targets.forEach((el) => io.observe(el));
  entrances.push(io);
}

/** Marks watched elements while they are on screen; CSS pauses every ambient loop outside that state. */
function watch() {
  observer?.disconnect();
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          el.dataset.inview = "";
          el.dataset.seen = "";
        } else delete el.dataset.inview;
      }
    },
    { rootMargin: "8% 0px 8% 0px" },
  );
  document.querySelectorAll("[data-watch]").forEach((el) => observer!.observe(el));
}

/** Builds every scroll-driven entrance for the current page. Safe to call repeatedly. */
function choreograph() {
  const bundle = gsapReady();
  const root = document.documentElement;
  context?.revert();
  context = null;
  entrances.forEach((io) => io.disconnect());
  entrances = [];
  if (!bundle || root.dataset.motion === "reduce") {
    root.dataset.reveal = "off";
    return;
  }
  const { gsap } = bundle;
  const introRun = root.dataset.intro === "run";
  const blocks = gsap.utils.toArray<HTMLElement>("[data-reveal]");
  // A group can hold compositions for other screen shapes (the hero has three); only what is rendered takes part.
  const rendered = (group: HTMLElement, selector: string) => Array.from(group.querySelectorAll<SVGElement>(selector)).filter((el) => el.getClientRects().length > 0);
  const groups = gsap.utils.toArray<HTMLElement>("[data-draw-group]").map((group) => ({ group, lines: rendered(group, "[data-draw]"), pops: rendered(group, "[data-pop]") }));
  const ctx = gsap.context(() => {
    gsap.set(blocks, { opacity: 0, y: (_, el: HTMLElement) => (el.dataset.reveal === "fade" ? 0 : 16) });
    for (const { lines, pops } of groups) {
      gsap.set(lines, { strokeDashoffset: 1 });
      gsap.set(pops, { opacity: 0, scale: 0.86, transformOrigin: "50% 50%" });
    }
    root.dataset.reveal = "on";
  });
  context = ctx;

  // Tweens are created when their elements arrive, inside the same context, so a later revert still undoes them.
  onEnterOnce(blocks, 0.9, (batch) =>
    ctx.add(() => gsap.to(batch, { opacity: 1, y: 0, duration: 0.62, ease: "power3.out", stagger: 0.06, overwrite: true, clearProps: "opacity,transform" })),
  );
  const byGroup = new Map(groups.map((entry) => [entry.group, entry]));
  onEnterOnce([...byGroup.keys()], 0.88, (arrived) => {
    for (const group of arrived) {
      const { lines, pops } = byGroup.get(group)!;
      ctx.add(() =>
        gsap
          .timeline({
            delay: Number(group.dataset.drawDelay || 0) + (group.dataset.introWait !== undefined && introRun ? 0.75 : 0),
            onComplete: () => void (group.dataset.drawn = ""),
          })
          .to(lines, { strokeDashoffset: 0, duration: 1.05, ease: "power2.inOut", stagger: { amount: Math.min(lines.length * 0.05, 0.75) } })
          .to(pops, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.5)", stagger: { amount: Math.min(pops.length * 0.04, 0.6) } }, 0.3),
      );
    }
  });
}

/**
 * The motion preference changed while a page is open. Turning animation down takes effect at once.
 * Turning it back up leaves the page as it stands: hiding everything again to replay its entrance would
 * blank a page someone is reading. Loops resume, and entrances return with the next page.
 */
function onMotionChange() {
  if (document.documentElement.dataset.motion === "reduce") return choreograph();
  if (!context) document.querySelectorAll<HTMLElement>("[data-draw-group]").forEach((group) => (group.dataset.drawn = ""));
}

export default function Runtime({ routes }: { routes: string[] }) {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    let alive = true;
    // Evaluating GSAP and building the entrances run as two tasks, so neither holds the main thread for long.
    loadGsap().then(
      () => setTimeout(() => alive && choreograph(), 0),
      () => void (document.documentElement.dataset.reveal = "off"),
    );
    const offMotion = subscribeMotion(onMotionChange);
    const offDisclosures = initDisclosures();
    const onVisibility = () => void (document.documentElement.dataset.tab = document.hidden ? "hidden" : "visible");
    const onClick = (event: MouseEvent) => {
      const el = (event.target as Element | null)?.closest?.("[data-ev]");
      if (!el) return;
      const params: Record<string, string> = {};
      for (const attr of Array.from(el.attributes)) if (attr.name.startsWith("data-ev-")) params[attr.name.slice(8)] = attr.value;
      track(el.getAttribute("data-ev")!, params);
    };
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("click", onClick);
    return () => {
      alive = false;
      offMotion();
      offDisclosures();
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("click", onClick);
      context?.revert();
      observer?.disconnect();
      entrances.forEach((io) => io.disconnect());
    };
  }, []);

  // Runs before paint on every navigation, so new content is never shown and then hidden.
  useIsoLayoutEffect(() => {
    watch();
    if (first.current) first.current = false;
    else {
      document.documentElement.dataset.nav = "";
      choreograph();
    }
  }, [pathname]);

  useEffect(() => {
    trackPageView(pathname, routes);
    return subscribeConsent(() => trackPageView(pathname, routes));
  }, [pathname, routes]);

  return null;
}
