"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { deviceReduces, reduceChosen, setReduceAnimation, subscribeMotion } from "@/lib/motion";

/**
 * The single place animation can be turned down, opened from "Accessibility" in the footer.
 * The site already follows the device's reduce-motion setting; this adds the same result for one browser.
 */
export default function AccessibilityDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const chosen = useSyncExternalStore(subscribeMotion, reduceChosen, () => false);
  const device = useSyncExternalStore(subscribeMotion, deviceReduces, () => false);

  useEffect(() => {
    const open = () => {
      if (dialog.current && !dialog.current.open) dialog.current.showModal();
    };
    window.addEventListener("j0:accessibility", open);
    return () => window.removeEventListener("j0:accessibility", open);
  }, []);

  return (
    <dialog
      ref={dialog}
      className="dialog dialog--narrow"
      aria-labelledby="accessibility-title"
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current?.close();
      }}
    >
      <div className="dialog__body">
        <div className="dialog__head">
          <h2 id="accessibility-title">Accessibility</h2>
          <button type="button" className="dialog__close" aria-label="Close" onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <p className="muted">
          Animation on this site is decorative, and every page reads the same without it. It follows your device&rsquo;s reduce-motion setting automatically.
        </p>
        <label className="pref">
          <input type="checkbox" checked={chosen || device} disabled={device && !chosen} onChange={(event) => setReduceAnimation(event.target.checked)} />
          <span>
            <span className="pref__name">Reduce animation on this site</span>
            <span className="pref__note">{device && !chosen ? "Already reduced by your device setting." : "Stops looping and scrolling animation in this browser."}</span>
          </span>
        </label>
      </div>
    </dialog>
  );
}
