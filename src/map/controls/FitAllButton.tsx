"use client";

import { type LngLatBoundsLike } from "maplibre-gl";
import type { LngLat } from "../../lib/types";
import { useMapContext } from "../MapContext";
import { ControlButton } from "./MapControls";

type FitAllButtonProps = {
  points: LngLat[];
  padding?: number;
  maxZoom?: number;
};

function toBounds(points: LngLat[]): LngLatBoundsLike {
  let minLng = Number.POSITIVE_INFINITY;
  let minLat = Number.POSITIVE_INFINITY;
  let maxLng = Number.NEGATIVE_INFINITY;
  let maxLat = Number.NEGATIVE_INFINITY;

  for (const [lng, lat] of points) {
    minLng = Math.min(minLng, lng);
    minLat = Math.min(minLat, lat);
    maxLng = Math.max(maxLng, lng);
    maxLat = Math.max(maxLat, lat);
  }

  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ];
}

export function FitAllButton({
  points,
  padding = 56,
  maxZoom = 12,
}: FitAllButtonProps) {
  const { map } = useMapContext();
  const disabled = points.length === 0;

  return (
    <ControlButton
      title="Fit all points"
      aria-label="Fit all points"
      disabled={disabled}
      className={disabled ? "cursor-not-allowed opacity-40" : ""}
      onClick={() => {
        if (!map || disabled) return;

        if (points.length === 1) {
          map.easeTo({ center: points[0], zoom: Math.min(maxZoom, 13), duration: 320 });
          return;
        }

        const bounds = toBounds(points);

        map.fitBounds(bounds, {
          padding,
          maxZoom,
          duration: 420,
        });
      }}
    >
      <span className="text-sm">⤢</span>
    </ControlButton>
  );
}
