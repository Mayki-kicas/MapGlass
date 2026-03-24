"use client";

import { type PropsWithChildren } from "react";
import { cn } from "../lib/cn";
import type { OverlayPosition } from "../lib/types";

type MapOverlayProps = PropsWithChildren<{
  position?: OverlayPosition;
  className?: string;
}>;

const POSITION_CLASSES: Record<OverlayPosition, string> = {
  "top-left": "left-3 top-3",
  "top-right": "right-3 top-3",
  "bottom-left": "left-3 bottom-3",
  "bottom-right": "right-3 bottom-3",
};

export function MapOverlay({
  children,
  position = "bottom-left",
  className,
}: MapOverlayProps) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute z-20",
        POSITION_CLASSES[position],
        className,
      )}
    >
      {children}
    </div>
  );
}
