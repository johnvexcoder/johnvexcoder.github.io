"use client";
import { useEffect, useRef } from "react";
import { loadGsap } from "@/lib/gsap";
import { motionAllowed, subscribeMotion } from "@/lib/motion";

type Variant = { src: string; width?: number };
type Props = { variants: Variant[]; width: number; height: number; alt: string; sizes: string; priority?: boolean; fit: "scroll" | "cover" | "contain" };

/**
 * Full-page screenshot in a fixed window. While visible it travels from the top of the page to the
 * genuine bottom, rests, returns faster and repeats. There are no controls: the site-wide motion
 * setting stops it, and short images that already fit simply stay still.
 */
export default function ScrollPreview({ variants, width, height, alt, sizes, priority, fit }: Props) {
  const view = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const frame = view.current;
    const img = image.current;
    if (!frame || !img || fit !== "scroll") return;
    let timeline: { kill(): void; play(): void; pause(): void; progress(value?: number): number } | null = null;
    let visible = false;
    let disposed = false;

    const build = async () => {
      const progress = timeline ? timeline.progress() : 0;
      timeline?.kill();
      timeline = null;
      const travel = Math.round(frame.clientWidth * (height / width) - frame.clientHeight);
      // Nothing worth travelling: leave the image still at its top.
      if (!motionAllowed() || travel < frame.clientHeight * 0.3) {
        img.style.transform = "";
        return;
      }
      const { gsap } = await loadGsap();
      if (disposed) return;
      const down = Math.min(30, Math.max(7, travel / 80));
      const next = gsap
        .timeline({ repeat: -1, paused: true, defaults: { force3D: true } })
        .to(img, { y: 0, duration: 1.1 })
        .to(img, { y: -travel, duration: down, ease: "sine.out" })
        .to(img, { y: -travel, duration: 1.7 })
        .to(img, { y: 0, duration: Math.max(1.6, down / 3.2), ease: "power2.inOut" });
      next.progress(progress);
      timeline = next;
      if (visible) next.play();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) timeline?.play();
      else timeline?.pause();
    });
    io.observe(frame);
    let lastWidth = 0;
    const ro = new ResizeObserver(() => {
      if (frame.clientWidth === lastWidth) return;
      lastWidth = frame.clientWidth;
      build();
    });
    ro.observe(frame);
    const offMotion = subscribeMotion(build);
    return () => {
      disposed = true;
      io.disconnect();
      ro.disconnect();
      offMotion();
      timeline?.kill();
    };
  }, [width, height, fit]);

  return (
    <div className="shot__view" ref={view} data-fit={fit}>
      <img
        ref={image}
        className="shot__img"
        src={variants.at(-1)!.src}
        srcSet={variants.map((v) => `${v.src} ${v.width}w`).join(", ")}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
      />
    </div>
  );
}
