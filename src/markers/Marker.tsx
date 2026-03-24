"use client";

import { type PropsWithChildren, useCallback, useEffect, useState } from "react";
import type maplibregl from "maplibre-gl";
import { cn } from "../lib/cn";
import type { LngLat } from "../lib/types";
import { useMapContext } from "../map/MapContext";

export type MarkerVariant = "primary" | "secondary" | "danger";
export type MarkerClickPayload = { map: maplibregl.Map | null; lngLat: LngLat };

type MarkerProps = PropsWithChildren<{
  lngLat: LngLat;
  variant?: MarkerVariant;
  className?: string;
  onClick?: (payload: MarkerClickPayload) => void;
}>;

const VARIANT_CLASS: Record<MarkerVariant, string> = {
  primary: "bg-sky-500",
  secondary: "bg-emerald-500",
  danger: "bg-rose-500",
};

export function Marker({
  lngLat,
  variant = "primary",
  className,
  onClick,
  children,
}: MarkerProps) {
  const { map } = useMapContext();
  const [xy, setXy] = useState<{ x: number; y: number } | null>(null);

  const update = useCallback(() => {
    if (!map) return;
    const projected = map.project({ lng: lngLat[0], lat: lngLat[1] });
    setXy({ x: projected.x, y: projected.y });
  }, [map, lngLat]);

  useEffect(() => {
    if (!map) return;
    update();
    map.on("move", update);
    return () => {
      map.off("move", update);
    };
  }, [map, update]);

  if (!xy) return null;

  return (
    <div
      className="pointer-events-auto absolute z-30 -translate-x-1/2 -translate-y-1/2"
      style={{ left: xy.x, top: xy.y }}
    >
      <button
        onClick={() => onClick?.({ map, lngLat })}
        className={cn(
          "relative h-4 w-4 rounded-full ring-4 ring-white/50 shadow-[0_0_0_1px_rgba(0,0,0,0.08)] transition",
          "animate-[marker-in_220ms_ease-out]",
          VARIANT_CLASS[variant],
          className,
        )}
      />
      {children}
    </div>
  );
}
