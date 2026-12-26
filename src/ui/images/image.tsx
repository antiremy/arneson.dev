import { useEffect, useRef, useState } from "react";

export interface ImageMetadata {
  src: string;
  width: number;
  height: number;
}

export default function ClickableImage(props: {
  src: ImageMetadata;
  alt: string;
}) {
  const [showOriginal, setShowOriginal] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showOriginal) return;

    // Only the dialog itself is focusable, so keep focus trapped there for
    // the duration of the modal rather than letting Tab escape to the page
    // underneath.
    const trigger = triggerRef.current;
    dialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowOriginal(false);
      if (e.key === "Tab") e.preventDefault();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [showOriginal]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setShowOriginal(true)}
        className="block w-full cursor-pointer"
        aria-label={`Enlarge ${props.alt}`}
      >
        <img
          src={props.src.src}
          width={props.src.width}
          height={props.src.height}
          loading="lazy"
          decoding="async"
          className="h-auto w-full"
          alt={props.alt + " thumbnail"}
        />
      </button>
      {showOriginal && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={props.alt}
          tabIndex={-1}
          className="fixed top-0 left-0 z-10 flex h-full w-screen items-center justify-center overflow-hidden bg-black/65 outline-none"
          onClick={() => setShowOriginal(false)}
        >
          <img
            src={props.src.src}
            width={props.src.width}
            height={props.src.height}
            decoding="async"
            className="max-h-screen w-auto object-contain py-2"
            alt={props.alt}
          />
        </div>
      )}
    </>
  );
}
