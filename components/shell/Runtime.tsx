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
  if (!bundle || root.dataset.motion === "reduce") {
    root.dataset.reveal = "off";
    return;
  }
  const { gsap, ScrollTrigger } = bundle;
  context = gsap.context(() => {
    const blocks = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    gsap.set(blocks, { opacity: 0, y: (_, el: HTMLElement) => (el.dataset.reveal === "fade" ? 0 : 16) });
    // A group can hold compositions for other screen shapes (the hero has three); only what is rendered takes part.
    const rendered = (group: HTMLElement, selector: string) => Array.from(group.querySelectorAll<SVGElement>(selector)).filter((el) => el.getClientRects().length > 0);
    const groups = gsap.utils.toArray<HTMLElement>("[data-draw-group]").map((group) => ({ group, lines: rendered(group, "[data-draw]"), pops: rendered(group, "[data-pop]") }));
    for (const { lines, pops } of groups) {
      gsap.set(lines, { strokeDashoffset: 1 });
      gsap.set(pops, { opacity: 0, scale: 0.86, transformOrigin: "50% 50%" });
    }
    root.dataset.reveal = "on";

    ScrollTrigger.batch(blocks, {
      start: "top 90%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.62, ease: "power3.out", stagger: 0.06, overwrite: true, clearProps: "opacity,transform" }),
    });
    for (const { group, lines, pops } of groups) {
      gsap
        .timeline({
          delay: Number(group.dataset.drawDelay || 0) + (group.dataset.introWait !== undefined && root.dataset.intro === "run" ? 0.75 : 0),
          scrollTrigger: { trigger: group, start: "top 88%", once: true },
          onComplete: () => void (group.dataset.drawn = ""),
        })
        .to(lines, { strokeDashoffset: 0, duration: 1.05, ease: "power2.inOut", stagger: { amount: Math.min(lines.length * 0.05, 0.75) } })
        .to(pops, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.5)", stagger: { amount: Math.min(pops.length * 0.04, 0.6) } }, 0.3);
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
    loadGsap().then(() => alive && choreograph(), () => void (document.documentElement.dataset.reveal = "off"));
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
