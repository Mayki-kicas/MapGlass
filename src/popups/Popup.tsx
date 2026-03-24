"use client";

import { type PropsWithChildren } from "react";
import { cn } from "../lib/cn";

type PopupProps = PropsWithChildren<{
  open?: boolean;
  title?: string;
  description?: string;
  className?: string;
}>;

export function Popup({
  open = true,
  title,
  description,
  className,
  children,
}: PopupProps) {
  if (!open) return null;

  return (
    <div
      className={cn(
        "absolute left-1/2 top-[-12px] z-40 w-64 -translate-x-1/2 -translate-y-full",
        className,
      )}
    >
      <div className="rounded-xl border border-[var(--map-border)] bg-[var(--map-surface-strong)] p-3 shadow-xl">
        {title ? <div className="text-sm font-semibold text-[var(--map-text)]">{title}</div> : null}
        {description ? <div className="mt-1 text-xs text-[var(--map-text-muted)]">{description}</div> : null}
        {children}
      </div>
      <div className="mx-auto h-2 w-2 rotate-45 border-b border-r border-[var(--map-border)] bg-[var(--map-surface-strong)]" />
    </div>
  );
}
