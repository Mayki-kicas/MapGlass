export type LngLat = [number, number];

export type ViewState = {
  center: LngLat;
  zoom: number;
  bearing?: number;
  pitch?: number;
};

export type MapTheme = "light" | "dark";
export type MapStylePreset = "light" | "dark" | "streets";
export type UiStylePreset = "minimal" | "glassy";

export type OverlayPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";
