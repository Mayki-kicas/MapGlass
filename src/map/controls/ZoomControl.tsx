"use client";

import { useMapContext } from "../MapContext";
import { ControlButton } from "./MapControls";

export function ZoomControl() {
  const { map } = useMapContext();
  const duration = 220;

  return (
    <div className="flex flex-col gap-2">
      <ControlButton aria-label="Zoom in" onClick={() => map?.zoomIn({ duration })}>+</ControlButton>
      <ControlButton aria-label="Zoom out" onClick={() => map?.zoomOut({ duration })}>-</ControlButton>
    </div>
  );
}
