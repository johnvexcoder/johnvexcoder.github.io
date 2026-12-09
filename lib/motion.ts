/** Set only when a visitor asks this site to reduce animation. Absent means "follow the device setting". */
export const MOTION_KEY = "j0-motion";
/** The homepage introduction plays once per browser session. */
export const INTRO_KEY = "j0-intro";

/**
 * Runs before first paint (inlined in <head>). Animation is reduced when the device asks for it
 * (prefers-reduced-motion) or when the visitor chose it in the footer's Accessibility dialog.
 */
export const motionBootstrap = `(()=>{try{var d=document.documentElement,s=null;try{s=localStorage.getItem('${MOTION_KEY}')}catch(e){}var r=s==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches;d.dataset.motion=r?'reduce':'full';if(!r){d.dataset.reveal='pending';setTimeout(function(){if(d.dataset.reveal==='pending')d.dataset.reveal='off'},3500);if(location.pathname==='/'){try{if(!sessionStorage.getItem('${INTRO_KEY}')){sessionStorage.setItem('${INTRO_KEY}','1');d.dataset.intro='run';setTimeout(function(){d.dataset.intro='done'},2600)}}catch(e){}}}}catch(e){}})();`;

export const motionAllowed = () => typeof document !== "undefined" && document.documentElement.dataset.motion !== "reduce";

const deviceQuery = () => window.matchMedia("(prefers-reduced-motion: reduce)");
const stored = () => {
  try {
    return localStorage.getItem(MOTION_KEY) === "reduce";
  } catch {
    return false;
  }
};

/** Applies the device setting and the stored choice to the document, then tells every listener. */
function apply() {
  const reduce = stored() || deviceQuery().matches;
  const root = document.documentElement;
  root.dataset.motion = reduce ? "reduce" : "full";
  if (reduce) root.dataset.reveal = "off";
  window.dispatchEvent(new Event("j0:motion"));
}

/** The one site-wide choice: reduce animation here, or go back to following the device. */
export function setReduceAnimation(reduce: boolean) {
  try {
    if (reduce) localStorage.setItem(MOTION_KEY, "reduce");
    else localStorage.removeItem(MOTION_KEY);
  } catch {
    /* the choice lasts for this page only */
  }
  apply();
}

let watchingDevice = false;

/** Listeners hear one "j0:motion" event per change, however many of them there are. */
export function subscribeMotion(callback: () => void) {
  if (!watchingDevice) {
    // One listener for the device setting, for the life of the page. It re-applies and announces the change once.
    watchingDevice = true;
    deviceQuery().addEventListener("change", apply);
  }
  window.addEventListener("j0:motion", callback);
  return () => window.removeEventListener("j0:motion", callback);
}
/** True when the visitor has asked this site to reduce animation. */
export const reduceChosen = () => stored();
/** True when the device itself asks for reduced motion. */
export const deviceReduces = () => deviceQuery().matches;
