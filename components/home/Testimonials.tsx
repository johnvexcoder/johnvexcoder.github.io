"use client";
import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { motionAllowed } from "@/lib/motion";

export type Review = { id: string; name: string; company: string | null; rating: number; quote: string; avatar: string };

function Card({ review }: { review: Review }) {
  return (
    <li className="tcard card">
      <figure>
        <p className="tcard__stars">
          {Array.from({ length: review.rating }, (_, index) => (
            <Star key={index} size={15} aria-hidden="true" />
          ))}
          <span className="sr-only">Rated {review.rating} out of 5</span>
        </p>
        <blockquote>
          <p>{review.quote}</p>
        </blockquote>
        <figcaption>
          <img src={review.avatar} alt="" width={40} height={40} loading="lazy" decoding="async" draggable={false} />
          <span>
            <b>{review.name}</b>
            {review.company && <small>{review.company}</small>}
          </span>
        </figcaption>
      </figure>
    </li>
  );
}

/**
 * The one section that can be moved sideways by hand: drag with a mouse, swipe on touch, use the arrow
 * keys or the two direction buttons. It drifts on its own and loops without an end; it holds still while
 * it is hovered, focused or dragged, and does not drift at all when motion is reduced.
 * The two extra copies that make the loop seamless are hidden from assistive technology and cannot take focus.
 */
export default function Testimonials({ reviews }: { reviews: Review[] }) {
  const region = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const nudge = useRef<(direction: number) => void>(() => {});

  useEffect(() => {
    const view = region.current;
    const strip = track.current;
    if (!view || !strip) return;
    let offset = 0;
    let span = 0;
    let velocity = 0;
    let frame = 0;
    let last = 0;
    let visible = false;
    let held = false;
    let drag: { id: number; x: number; from: number; lastX: number; lastT: number; moved: boolean } | null = null;

    const measure = () => {
      span = strip.scrollWidth / 3;
    };
    const paint = () => {
      if (span) offset = ((offset % span) + span) % span;
      strip.style.transform = `translate3d(${-(span + offset)}px,0,0)`;
    };
    const tick = (now: number) => {
      const dt = Math.min(48, now - (last || now));
      last = now;
      if (!drag) {
        if (Math.abs(velocity) > 0.004) {
          offset += velocity * dt;
          velocity *= Math.pow(0.93, dt / 16);
        } else if (!held && motionAllowed()) offset += 0.03 * dt;
      }
      paint();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!frame && visible) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    view.dataset.ready = "";
    measure();
    paint();

    nudge.current = (direction) => {
      const card = strip.querySelector<HTMLElement>(".tcard");
      const step = (card?.offsetWidth ?? 320) + 20;
      if (motionAllowed()) velocity = (direction * step * 0.07) / 16;
      else {
        offset += direction * step;
        paint();
      }
      start();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(view);
    const ro = new ResizeObserver(() => {
      measure();
      paint();
    });
    ro.observe(strip);

    const down = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, from: offset, lastX: event.clientX, lastT: event.timeStamp, moved: false };
      velocity = 0;
    };
    const move = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        view.setPointerCapture(event.pointerId);
        view.dataset.dragging = "";
      }
      offset = drag.from - dx;
      const dt = Math.max(1, event.timeStamp - drag.lastT);
      velocity = -(event.clientX - drag.lastX) / dt;
      drag.lastX = event.clientX;
      drag.lastT = event.timeStamp;
      paint();
    };
    const up = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (event.timeStamp - drag.lastT > 90 || !drag.moved) velocity = 0;
      velocity = Math.max(-2.4, Math.min(2.4, velocity));
      drag = null;
      delete view.dataset.dragging;
    };
    const wheel = (event: WheelEvent) => {
      // Only a deliberately sideways gesture moves the carousel; vertical scrolling is never taken.
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      offset += event.deltaX;
      velocity = 0;
      paint();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      nudge.current(event.key === "ArrowRight" ? 1 : -1);
    };
    const hold = () => void (held = true);
    const free = () => void (held = view.matches(":hover") && matchMedia("(hover: hover)").matches);
    const blur = () => void (held = view.matches(":hover") && matchMedia("(hover: hover)").matches);

    view.addEventListener("pointerdown", down);
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", up);
    view.addEventListener("wheel", wheel, { passive: false });
    view.addEventListener("keydown", key);
    view.addEventListener("mouseenter", hold);
    view.addEventListener("mouseleave", free);
    view.addEventListener("focusin", hold);
    view.addEventListener("focusout", blur);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      view.removeEventListener("pointerdown", down);
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", up);
      view.removeEventListener("pointercancel", up);
      view.removeEventListener("wheel", wheel);
      view.removeEventListener("keydown", key);
      view.removeEventListener("mouseenter", hold);
      view.removeEventListener("mouseleave", free);
      view.removeEventListener("focusin", hold);
      view.removeEventListener("focusout", blur);
      delete view.dataset.ready;
      strip.style.transform = "";
    };
  }, []);

  return (
    <div className="tcar">
      <div className="tcar__view" ref={region} role="region" aria-roledescription="carousel" aria-label="Client feedback. Use the left and right arrow keys to move." tabIndex={0}>
        <div className="tcar__track" ref={track}>
          <ul className="tcar__set" aria-hidden="true" inert>
            {reviews.map((review) => (
              <Card key={review.id} review={review} />
            ))}
          </ul>
          <ul className="tcar__set">
            {reviews.map((review) => (
              <Card key={review.id} review={review} />
            ))}
          </ul>
          <ul className="tcar__set" aria-hidden="true" inert>
            {reviews.map((review) => (
              <Card key={review.id} review={review} />
            ))}
          </ul>
        </div>
      </div>
      <div className="tcar__nav wrap">
        <button type="button" aria-label="Previous review" onClick={() => nudge.current(-1)}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next review" onClick={() => nudge.current(1)}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
