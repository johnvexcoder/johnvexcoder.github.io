"use client";
import { useEffect, useRef } from "react";
import { loadGsap } from "@/lib/gsap";
import { motionAllowed, subscribeMotion } from "@/lib/motion";

export type Role = { period: string; title: string; place: string; summary: string; current: boolean };

const sentenceCase = (value: string) => value.toLowerCase().replace(/(^|[\s—-])([a-z])/g, (_, lead: string, letter: string) => lead + letter.toUpperCase());

/**
 * Career Signal Timeline: newest role first. A signal travels the pathway from the newest role to the
 * oldest on its own, briefly lighting each milestone as it passes, then repeats. It needs no controls,
 * pauses off screen, and is a static pathway when motion is reduced.
 */
export default function Timeline({ roles }: { roles: Role[] }) {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = list.current;
    if (!root) return;
    const signal = root.querySelector<HTMLElement>(".tl__signal")!;
    let timeline: { kill(): void; play(): void; pause(): void } | null = null;
    let visible = false;
    let disposed = false;

    const build = async () => {
      timeline?.kill();
      timeline = null;
      const items = Array.from(root.querySelectorAll<HTMLElement>(".tl__item"));
      items.forEach((item) => item.style.removeProperty("--lit"));
      signal.style.opacity = "0";
      if (!motionAllowed()) return;
      const { gsap } = await loadGsap();
      if (disposed) return;
      const height = root.offsetHeight;
      const speed = 130; // pixels per second: unhurried, easy to follow
      const duration = height / speed;
      const next = gsap.timeline({ repeat: -1, repeatDelay: 1.4, paused: true });
      next
        .fromTo(signal, { y: 0 }, { y: height, duration, ease: "none" }, 0)
        .fromTo(signal, { opacity: 0 }, { opacity: 1, duration: 0.35 }, 0)
        .to(signal, { opacity: 0, duration: 0.5 }, duration - 0.5);
      for (const item of items) {
        const at = (item.offsetTop + 18) / speed;
        next.to(item, { "--lit": 1, duration: 0.22, ease: "power1.out" }, at).to(item, { "--lit": 0, duration: 1.2, ease: "power1.inOut" }, at + 0.45);
      }
      timeline = next;
      if (visible) next.play();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) timeline?.play();
      else timeline?.pause();
    });
    io.observe(root);
    let lastHeight = 0;
    const ro = new ResizeObserver(() => {
      if (root.offsetHeight === lastHeight) return;
      lastHeight = root.offsetHeight;
      build();
    });
    ro.observe(root);
    const offMotion = subscribeMotion(build);
    return () => {
      disposed = true;
      io.disconnect();
      ro.disconnect();
      offMotion();
      timeline?.kill();
    };
  }, []);

  return (
    <div className="tl" ref={list}>
      <span className="tl__signal" aria-hidden="true" />
      <ol>
      {roles.map((role) => (
        <li key={`${role.place}-${role.period}`} className="tl__item" data-current={role.current ? "" : undefined} data-reveal>
          <span className="tl__node" aria-hidden="true" />
          <div className="tl__card">
            <p className="tl__period">
              {sentenceCase(role.period)}
              {role.current && <span className="tl__now">Current</span>}
            </p>
            <h3>{role.title}</h3>
            <p className="tl__place">{role.place}</p>
            <p className="tl__copy">{role.summary}</p>
          </div>
        </li>
      ))}
      </ol>
    </div>
  );
}
