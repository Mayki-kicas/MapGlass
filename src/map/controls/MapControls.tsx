"use client";

import { type ButtonHTMLAttributes, type PropsWithChildren } from "react";
import { cn } from "../../lib/cn";
import { MapOverlay } from "../MapOverlay";

const controlsShellClass =
  "pointer-events-auto flex flex-col gap-2 rounded-xl border border-[var(--map-border)] bg-[var(--map-surface)] p-2 shadow-lg backdrop-blur";

const controlButtonClass =
  "h-9 w-9 rounded-lg border border-[var(--map-border)] bg-[var(--map-surface-strong)] text-[var(--map-text)] shadow-sm transition hover:scale-[1.02] hover:brightness-110 active:scale-[0.98]";

export function MapControls({
  children,
  position = "top-right",
  className,
}: PropsWithChildren<{ position?: "top-right" | "top-left"; className?: string }>) {
  return (
    <MapOverlay position={position} className={className}>
      <div className={controlsShellClass}>{children}</div>
    </MapOverlay>
  );
}

export function ControlButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(controlButtonClass, props.className)}
    />
  );
}
