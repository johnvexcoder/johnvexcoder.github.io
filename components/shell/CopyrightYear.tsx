"use client";
import { useSyncExternalStore } from "react";

const subscribeNothing = () => () => {};

/**
 * The pages are static files, so a year written at build time goes out of date every January until the next
 * deploy. The built year is what the HTML carries; the browser then moves it forward, never back.
 */
export default function CopyrightYear({ built }: { built: number }) {
  return useSyncExternalStore(subscribeNothing, () => Math.max(built, new Date().getFullYear()), () => built);
}
