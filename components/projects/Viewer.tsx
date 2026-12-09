"use client";
import { useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";

type Props = { src: string; width: number; height: number; alt: string; label: string; title: string };

/** Opens the whole screenshot, still and at reading size, to be scrolled at the visitor's own pace. */
export default function Viewer({ src, width, height, alt, label, title }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="btn btn--ghost btn--small"
        onClick={() => {
          setOpen(true);
          requestAnimationFrame(() => dialog.current?.showModal());
        }}
      >
        <Maximize2 size={15} aria-hidden="true" />
        {label}
      </button>
      <dialog
        ref={dialog}
        className="dialog viewer"
        aria-label={title}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        {open && (
          <>
            <div className="viewer__bar">
              <p>{title}</p>
              <button type="button" className="dialog__close" aria-label="Close" onClick={() => dialog.current?.close()}>
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="viewer__scroll" tabIndex={0}>
              <img src={src} width={width} height={height} alt={alt} decoding="async" />
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
