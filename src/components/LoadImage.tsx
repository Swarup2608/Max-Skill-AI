"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { asset } from "@/lib/site";

const LOGO = ["M6 6h20", "M16 6v20", "M9 13h14", "M7 26l9-8 9 8"];

/** Pixel the astronaut drawing the logo, shown over an image slot while it loads. */
export function ImageLoader({ done }: { done: boolean }) {
  return (
    <span className={`ld-img${done ? " done" : ""}`} aria-hidden="true">
      <span className="mk">
        <svg viewBox="0 0 32 32" fill="none">
          {LOGO.map((d) => (
            <path key={d} d={d} pathLength={1} stroke="#ff8a4c" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pix" src={asset("/images/loader-pixel-draw.webp")} alt="" />
      </span>
    </span>
  );
}

type Props = ImageProps & {
  /** Classes for the wrapper used by non-`fill` images (e.g. `size-full`). */
  wrapClassName?: string;
};

/**
 * Drop-in for next/image that shows the astronaut logo-draw loader until the
 * image has loaded. `fill` images sit in an already-positioned parent, so the
 * loader is a sibling; sized images get a thin relative wrapper.
 */
export function LoadImage({ wrapClassName = "", onLoad, onError, fill, ...props }: Props) {
  const [done, setDone] = useState(false);
  const img = (
    <Image
      {...props}
      fill={fill}
      onLoad={(e) => { setDone(true); onLoad?.(e); }}
      onError={(e) => { setDone(true); onError?.(e); }}
    />
  );
  if (fill) return <>{img}<ImageLoader done={done} /></>;
  return (
    <span className={`relative block ${wrapClassName}`}>
      {img}
      <ImageLoader done={done} />
    </span>
  );
}
