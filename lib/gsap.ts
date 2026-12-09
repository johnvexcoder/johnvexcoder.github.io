/** GSAP is loaded once, after hydration, in its own chunk. Nothing above the fold waits for it. */
type Bundle = { gsap: typeof import("gsap").gsap; ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger };
let pending: Promise<Bundle> | null = null;
let ready: Bundle | null = null;

export function loadGsap(): Promise<Bundle> {
  pending ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([core, st]) => {
    core.gsap.registerPlugin(st.ScrollTrigger);
    core.gsap.config({ nullTargetWarn: false });
    ready = { gsap: core.gsap, ScrollTrigger: st.ScrollTrigger };
    return ready;
  });
  return pending;
}
export const gsapReady = () => ready;
