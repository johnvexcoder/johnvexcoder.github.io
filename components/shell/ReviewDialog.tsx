"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import ReviewForm from "@/components/forms/ReviewForm";

/** Opened only from "Leave a Review" in the footer. The form is mounted on first open. */
export default function ReviewDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const open = () => {
      setMounted(true);
      requestAnimationFrame(() => {
        if (dialog.current && !dialog.current.open) dialog.current.showModal();
      });
    };
    window.addEventListener("j0:review", open);
    return () => window.removeEventListener("j0:review", open);
  }, []);

  return (
    <dialog
      ref={dialog}
      className="dialog"
      aria-labelledby="review-title"
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current?.close();
      }}
    >
      {mounted && (
        <div className="dialog__body">
          <div className="dialog__head">
            <h2 id="review-title">Leave a review</h2>
            <button type="button" className="dialog__close" aria-label="Close" onClick={() => dialog.current?.close()}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <p className="muted">Worked with me on a project? Reviews are read first and published only with your permission.</p>
          <ReviewForm />
        </div>
      )}
    </dialog>
  );
}
