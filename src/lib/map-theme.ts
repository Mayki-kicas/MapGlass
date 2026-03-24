import type { MapStylePreset } from "./types";

export const MAP_STYLE_BY_PRESET: Record<MapStylePreset, string> = {
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
  streets: "https://demotiles.maplibre.org/style.json",
};
