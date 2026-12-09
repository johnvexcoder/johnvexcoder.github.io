"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import A from "@/components/ui/A";
import { getConsent, setConsent, subscribeConsent } from "@/lib/analytics";

const subscribeNothing = () => () => {};

/**
 * Analytics choice. Nothing is measured until "Accept Analytics" is chosen; both answers have equal weight.
 * The same panel reopens from Privacy Settings in the footer so the choice can be changed or withdrawn.
 */
export default function ConsentPanel() {
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => null);
  const [reopened, setReopened] = useState(false);
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener("j0:privacy", open);
    return () => window.removeEventListener("j0:privacy", open);
  }, []);
  useEffect(() => {
    if (reopened) panel.current?.focus();
  }, [reopened]);

  if (!hydrated || (consent !== null && !reopened)) return null;

  const choose = (value: "granted" | "denied") => {
    setReopened(false);
    setConsent(value);
  };

  return (
    <aside className="consent" ref={panel} tabIndex={-1} aria-labelledby="consent-title">
      <h2 id="consent-title">{reopened ? "Privacy settings" : "Analytics"}</h2>
      <p>
        Google Analytics helps me see which pages are useful. It only runs if you accept, and you can change this any time in Privacy Settings. See the <A href="/privacy-policy/">Privacy Policy</A>.
      </p>
      {reopened && consent && (
        <p className="consent__state" role="status">
          Current choice: analytics {consent === "granted" ? "accepted" : "declined"}.
        </p>
      )}
      <div className="consent__actions">
        <button type="button" className="btn btn--ghost btn--small" onClick={() => choose("granted")}>
          Accept Analytics
        </button>
        <button type="button" className="btn btn--ghost btn--small" onClick={() => choose("denied")}>
          Decline Analytics
        </button>
      </div>
      {reopened && (
        <button type="button" className="consent__close" onClick={() => setReopened(false)}>
          Close without changing
        </button>
      )}
    </aside>
  );
}
