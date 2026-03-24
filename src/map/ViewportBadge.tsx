"use client";

import type { CSSProperties } from "react";
import { useMapContext } from "./MapContext";

const badgeStyle: CSSProperties = {
  border: "1px solid var(--map-border)",
  background: "var(--map-overlay)",
  color: "var(--map-text)",
};

export function ViewportBadge() {
  const { viewState } = useMapContext();
  const [lng, lat] = viewState.center;

  return (
    <div className="pointer-events-auto rounded-full px-3 py-1.5 text-xs shadow-md backdrop-blur" style={badgeStyle}>
      {lat.toFixed(4)} / {lng.toFixed(4)} · z{viewState.zoom.toFixed(2)}
    </div>
  );
}
