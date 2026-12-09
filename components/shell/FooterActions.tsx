"use client";

/** Utility controls that need the browser: the review dialog, consent settings and accessibility options. */
export default function FooterActions() {
  return (
    <>
      <li>
        <button type="button" className="foot__util" onClick={() => window.dispatchEvent(new Event("j0:review"))}>
          Leave a Review
        </button>
      </li>
      <li>
        <button type="button" className="foot__util" data-ev="privacy_open" data-ev-location="footer" onClick={() => window.dispatchEvent(new Event("j0:privacy"))}>
          Privacy Settings
        </button>
      </li>
      <li>
        <button type="button" className="foot__util" onClick={() => window.dispatchEvent(new Event("j0:accessibility"))}>
          Accessibility
        </button>
      </li>
    </>
  );
}
