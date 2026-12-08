"use client";
import { useEffect } from "react";
import FAQMotion from "./FAQMotion";
import { usePathname } from "next/navigation";

/** Settled server HTML is the fallback. One observer owns finite page enhancement. */
export default function PremiumPageMotion({
  density = "editorial",
}: {
  density?: string;
}) {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(
      density === "home"
        ? "#main"
        : ".services-page, .case-study, .editorial-page",
    );
    if (
      !root ||
      typeof root.animate !== "function" ||
      typeof IntersectionObserver === "undefined"
    )
      return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const animations = new Set<Animation>();
    const seen = new WeakSet<Element>();
    const easing = "cubic-bezier(.22,1,.36,1)";
    let disposed = false;
    let idle: number | undefined;
    const allowed = () =>
      !disposed &&
      !preference.matches &&
      !connection?.saveData &&
      !document.hidden;
    const play = (
      element: HTMLElement | SVGElement,
      keyframes: Keyframe[],
      duration: number,
      delay = 0,
    ) => {
      if (
        !allowed() ||
        element.contains(document.activeElement) ||
        element.closest("form, .review-dialog-backdrop")
      )
        return;
      // With fill "none" a start delay would show the settled state, then snap
      // back to the first frame. Holding the first frame inside the timeline
      // keeps staggered entrances continuous.
      const total = duration + Math.max(0, delay);
      const last = keyframes.length - 1;
      const frames =
        delay > 0
          ? [
              { ...keyframes[0], offset: 0 },
              ...keyframes.map((frame, index) => ({
                easing,
                ...frame,
                offset:
                  (delay + Number(frame.offset ?? index / last) * duration) /
                  total,
              })),
            ]
          : keyframes;
      const animation = element.animate(frames, {
        duration: total,
        // Delayed entrances ease per keyframe so the hold segment stays a hold.
        easing: delay > 0 ? "linear" : easing,
        fill: "none",
      });
      animations.add(animation);
      animation.finished
        .then(() => animations.delete(animation))
        .catch(() => animations.delete(animation));
      return animation;
    };
    const selector = [
      "[data-service-illustration]",
      ".project-schematic",
      ".project-plate .preview",
      ".work-card",
      ".section-heading",
      ".profile-section-heading",
      ".capability-ledger > section",
      ".experience-ledger li",
      ".profile-evidence-grid > a",
      ".availability-strip",
      ".consultation-note",
      ".service-card",
      ".premium-service",
      ".service-tile",
      ".service-family-head",
      ".selected-work-card",
      ".service-detail-body section",
      ".service-scope",
      ".engineering-steps > li",
      ".service-engineering-heading",
      ".engineering-inputs",
      ".verification-grid > div",
      ".service-care",
      ".service-faq",
      ".service-cta",
      ".service-navigation",
      ".service-process > div > div",
      ".case-story section",
      ".case-story aside",
      ".case-pagination",
      ".case-media",
      ".project-narrative",
      ".archive-toolbar",
      ".skill-group",
      ".timeline-entry",
      ".independent-work",
      ".about-copy",
      ".contact-copy",
      ".services-home-footer",
      ".testimonial-viewport",
    ].join(",");
    const candidates = [...root.querySelectorAll<HTMLElement>(selector)].filter(
      (element) => {
        const ancestor = element.parentElement?.closest(selector);
        return (
          !element.closest("#home, form") &&
          (!ancestor || !root.contains(ancestor))
        );
      },
    );
    const observer = new IntersectionObserver(
      (entries) => {
        if (!allowed()) return;
        for (const entry of entries) {
          if (!entry.isIntersecting || seen.has(entry.target)) continue;
          const element = entry.target as HTMLElement;
          seen.add(element);
          observer.unobserve(element);
          element.setAttribute("data-motion-entered", "");
          if (element.matches("[data-service-illustration]")) {
            // Animate the outer frame once; nested panels assemble independently only inside it.
            const parts = [
              ...element.querySelectorAll<HTMLElement | SVGElement>(
                "[data-assembly]",
              ),
            ];
            for (const [index, part] of parts.entries()) {
              const connectionPart =
                part.getAttribute("data-assembly") === "connection";
              play(
                part,
                connectionPart
                  ? [
                      { opacity: 0.5, transform: "scaleX(.75)" },
                      { opacity: 1, transform: "scaleX(1)" },
                    ]
                  : [
                      {
                        opacity: 0.7,
                        transform: `translateY(${index ? 9 : 14}px) scale(.985)`,
                      },
                      { opacity: 1, transform: "translateY(0) scale(1)" },
                    ],
                460,
                Math.min(index * 55, 440),
              );
            }
            continue;
          }
          if (element.matches(".project-schematic")) {
            // Diagrams draw their connections source-to-destination, then settle.
            const links = [
              ...element.querySelectorAll<SVGPathElement>(
                ".schematic-links path",
              ),
            ];
            for (const [index, link] of links.entries())
              play(
                link,
                [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
                620,
                120 + index * 70,
              );
            const nodes = [
              ...element.querySelectorAll<SVGGElement>(
                ".schematic-node, .schematic-hub",
              ),
            ];
            for (const [index, node] of nodes.entries())
              play(node, [{ opacity: 0.35 }, { opacity: 1 }], 380, index * 40);
            continue;
          }
          if (
            element.matches(
              ".section-heading, .profile-section-heading, .service-engineering-heading",
            )
          ) {
            // Headline lifts out of its own line box; supporting copy follows.
            const title = element.querySelector<HTMLElement>("h1, h2");
            if (title)
              play(
                title,
                [
                  {
                    clipPath: "inset(100% -0.3em -0.3em -0.3em)",
                    transform: "translateY(.28em)",
                  },
                  {
                    clipPath: "inset(-0.3em -0.3em -0.3em -0.3em)",
                    transform: "translateY(0)",
                  },
                ],
                density === "compact" ? 420 : 620,
              );
            const copy = [...element.querySelectorAll<HTMLElement>("p")].filter(
              (node) => !title?.contains(node),
            );
            for (const [index, node] of copy.entries())
              play(
                node,
                [
                  { opacity: 0.4, transform: "translateY(6px)" },
                  { opacity: 1, transform: "translateY(0)" },
                ],
                420,
                160 + index * 60,
              );
            continue;
          }
          if (element.matches(".project-plate .preview, .work-card")) {
            // Media opens from its centre like an aperture; work thumbnails settle inside.
            const frame = element.matches(".work-card")
              ? element.querySelector<HTMLElement>(".work-card-image")
              : element;
            const position = element.parentElement
              ? [...element.parentElement.children].indexOf(element)
              : 0;
            const delay = element.matches(".work-card")
              ? (position % 3) * 70
              : 80;
            if (frame)
              play(
                frame,
                [
                  { clipPath: "inset(7% 5% 7% 5% round 10px)", opacity: 0.55 },
                  { clipPath: "inset(0% 0% 0% 0% round 10px)", opacity: 1 },
                ],
                680,
                delay,
              );
            const image = element.matches(".work-card")
              ? element.querySelector<HTMLElement>(".work-card-image img")
              : null;
            if (image)
              play(
                image,
                [{ transform: "scale(1.06)" }, { transform: "scale(1)" }],
                900,
                delay,
              );
            if (element.matches(".work-card")) {
              const copy =
                element.querySelector<HTMLElement>(".work-card-copy");
              if (copy)
                play(
                  copy,
                  [
                    { opacity: 0.4, transform: "translateY(10px)" },
                    { opacity: 1, transform: "translateY(0)" },
                  ],
                  460,
                  delay + 120,
                );
            }
            continue;
          }
          if (element.matches(".skill-group")) {
            // The group arrives, then its tools register one after another.
            play(
              element,
              [
                { opacity: 0.65, transform: "translateY(14px)" },
                { opacity: 1, transform: "translateY(0)" },
              ],
              360,
            );
            const icons = [
              ...element.querySelectorAll<HTMLElement>(".skill-icon"),
            ];
            for (const [index, icon] of icons.entries())
              play(
                icon,
                [
                  { opacity: 0.2, transform: "scale(.84)" },
                  { opacity: 1, transform: "scale(1)" },
                ],
                300,
                120 + Math.min(index * 30, 300),
              );
            continue;
          }
          const card = element.matches(
            ".service-card, .premium-service, .service-tile, .selected-work-card, .skill-group, .profile-evidence-grid > a, .engineering-steps > li, .verification-grid > div",
          );
          const ledger = element.matches(
            ".timeline-entry, .experience-ledger li, .service-process > div > div",
          );
          const index = element.parentElement
            ? [...element.parentElement.children].indexOf(element)
            : 0;
          play(
            element,
            [
              {
                opacity: 0.65,
                transform: card
                  ? "translateY(20px) scale(.975)"
                  : ledger
                    ? "translateX(-16px)"
                    : "translateY(10px)",
              },
              { opacity: 1, transform: "translate(0,0) scale(1)" },
            ],
            density === "compact" ? 240 : 360,
            card || ledger ? (index % 3) * 45 : 0,
          );
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -16px 0px" },
    );
    const register = () => {
      if (allowed())
        for (const element of candidates)
          if (!seen.has(element)) observer.observe(element);
    };
    // Keep enhancement setup out of initial hydration; no initial hidden classes are needed.
    const idleSupported = typeof window.requestIdleCallback === "function";
    if (idleSupported)
      idle = window.requestIdleCallback(register, { timeout: 1200 });
    else idle = window.setTimeout(register, 80);
    const cancel = () => {
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    };
    const preferenceChange = () => {
      if (!allowed()) {
        cancel();
        observer.disconnect();
      } else register();
    };
    const visibilityChange = () => {
      if (document.hidden) cancel();
      else register();
    };
    const focus = () => {
      for (const animation of animations) {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        if (
          target instanceof Element &&
          target.contains(document.activeElement)
        )
          animation.cancel();
      }
    };
    root.addEventListener("focusin", focus);
    // FAQMotion owns native disclosure feedback.
    preference.addEventListener("change", preferenceChange);
    document.addEventListener("visibilitychange", visibilityChange);
    return () => {
      disposed = true;
      observer.disconnect();
      cancel();
      if (idle !== undefined) {
        if (idleSupported) window.cancelIdleCallback(idle);
        else window.clearTimeout(idle);
      }
      root.removeEventListener("focusin", focus);

      preference.removeEventListener("change", preferenceChange);
      document.removeEventListener("visibilitychange", visibilityChange);
    };
  }, [pathname, density]);
  return <FAQMotion />;
}
