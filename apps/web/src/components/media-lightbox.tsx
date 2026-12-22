"use client";

import Image, { type ImageProps } from "next/image";
import { Maximize2, X } from "lucide-react";
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export function MediaLightbox({ label, children, trigger, className }: {
  label: string;
  children: ReactNode;
  trigger?: ReactNode;
  className?: string;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return <>
    <button ref={opener} type="button" className={className ?? "media-enlarge"} aria-label={label} aria-haspopup="dialog"
      onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
      {trigger ?? <><Maximize2 size={18} aria-hidden="true" /> Vergrößern</>}
    </button>
    <dialog ref={dialog} className="media-dialog" aria-labelledby={titleId}
      onClose={() => { setOpen(false); opener.current?.focus(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="media-dialog-content">
        <h2 id={titleId} className="media-dialog-title">{label}</h2>
        <button type="button" className="media-dialog-close" aria-label="Vollbild schließen" onClick={() => dialog.current?.close()} autoFocus>
          <X size={24} aria-hidden="true" />
        </button>
        {open && children}
      </div>
    </dialog>
  </>;
}

export function ZoomableImage({ src, alt, label, focalPoint, children, unoptimized, ...props }:
  Pick<ImageProps, "src" | "alt" | "sizes" | "priority" | "unoptimized"> & {
    label: string;
    focalPoint?: string;
    children?: ReactNode;
  }) {
  return <MediaLightbox label={label} className="media-image-trigger"
    trigger={<>
      <Image src={src} alt={alt} fill unoptimized={unoptimized}
        style={{ "--media-focus": focalPoint } as CSSProperties} {...props} />
      {children}
      <span className="media-zoom-icon" aria-hidden="true"><Maximize2 size={18} /></span>
    </>}>
    <div className="media-dialog-image">
      <Image src={src} alt={alt} fill sizes="100vw" unoptimized={unoptimized} />
    </div>
  </MediaLightbox>;
}
