"use client";

import { createContext, useContext } from "react";
import type maplibregl from "maplibre-gl";
import type { ViewState } from "../lib/types";

export type MapContextValue = {
  map: maplibregl.Map | null;
  viewState: ViewState;
  homeView: ViewState;
  setViewState: (v: ViewState) => void;
};

export const MapContext = createContext<MapContextValue | null>(null);

export function useMapContext() {
  const ctx = useContext(MapContext);
  if (!ctx) {
    throw new Error("useMapContext must be used inside <Map />");
  }
  return ctx;
}
