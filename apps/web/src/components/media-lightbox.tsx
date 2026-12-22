"use client";

import Image, { type ImageProps } from "next/image";
import { ImageCredit } from "./image-credit";
import { Maximize2, X } from "lucide-react";
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

export function MediaLightbox({ label, children, trigger, className, credit, lightBackground }: {
  label: string;
  children: ReactNode;
  credit?: ReactNode;
  trigger?: ReactNode;
  className?: string;
  lightBackground?: boolean;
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
    <dialog ref={dialog} className={lightBackground ? "media-dialog media-dialog-light" : "media-dialog"} aria-labelledby={titleId}
      onClose={() => { setOpen(false); opener.current?.focus(); }}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="media-dialog-content">
        <h2 id={titleId} className="media-dialog-title">{label}</h2>
        <button type="button" className="media-dialog-close" aria-label="Vollbild schließen" onClick={() => dialog.current?.close()} autoFocus>
          <X size={24} aria-hidden="true" />
        </button>
        {open && children}
        {open && credit}
      </div>
    </dialog>
  </>;
}

export function ZoomableImage({ src, alt, label, focalPoint, mobileFocalPoint, attribution, unoptimized, lightBackground, ...props }:
  Pick<ImageProps, "src" | "alt" | "sizes" | "priority" | "unoptimized"> & {
    label: string;
    focalPoint?: string;
    mobileFocalPoint?: string;
    attribution?: string;
    lightBackground?: boolean;
  }) {
  return <MediaLightbox label={label} className="media-image-trigger" lightBackground={lightBackground} credit={<ImageCredit attribution={attribution} as="footer" />}
    trigger={<>
      <Image src={src} alt={alt} fill unoptimized={unoptimized}
        style={{ "--media-focus": focalPoint, "--media-focus-mobile": mobileFocalPoint } as CSSProperties} {...props} />
      <span className="media-zoom-icon" aria-hidden="true"><Maximize2 size={18} /></span>
    </>}>
    <button type="button" className="media-dialog-image" aria-label="Bild antippen oder anklicken, um das Vollbild zu schließen"
      onClick={(event) => event.currentTarget.closest("dialog")?.close()}>
      <Image src={src} alt={alt} fill sizes="100vw" unoptimized={unoptimized} />
    </button>
  </MediaLightbox>;
}
