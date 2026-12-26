/**
 * GSAP is loaded once, after hydration, in its own chunk. Nothing above the fold waits for it.
 * Only the core is loaded: scroll entrances are triggered by IntersectionObserver (see Runtime),
 * so the ScrollTrigger plugin, its parse time and its layout reads stay off the phone's main thread.
 */
type Bundle = { gsap: typeof import("gsap").gsap };
let pending: Promise<Bundle> | null = null;
let ready: Bundle | null = null;

export function loadGsap(): Promise<Bundle> {
  pending ??= import("gsap").then((core) => {
    core.gsap.config({ nullTargetWarn: false });
    ready = { gsap: core.gsap };
    return ready;
  });
  return pending;
}
export const gsapReady = () => ready;
