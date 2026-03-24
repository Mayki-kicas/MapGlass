"use client";

import type { ViewState } from "../../lib/types";
import { useMapContext } from "../MapContext";
import { ControlButton } from "./MapControls";

export function ResetViewButton({ to }: { to?: ViewState }) {
  const { map, homeView } = useMapContext();
  const target = to ?? homeView;

  return (
    <ControlButton
      title="Reset view"
      aria-label="Reset view"
      onClick={() => {
        map?.easeTo({
          center: target.center,
          zoom: target.zoom,
          bearing: target.bearing ?? 0,
          pitch: target.pitch ?? 0,
          duration: 350,
        });
      }}
    >
      <span className="text-sm">⌂</span>
    </ControlButton>
  );
}
