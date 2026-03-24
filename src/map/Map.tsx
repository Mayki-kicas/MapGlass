"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import {
  type CSSProperties,
  type PropsWithChildren,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import maplibregl from "maplibre-gl";
import { cn } from "../lib/cn";
import { MAP_STYLE_BY_PRESET } from "../lib/map-theme";
import type {
  MapStylePreset,
  MapTheme,
  UiStylePreset,
  ViewState,
} from "../lib/types";
import { MapContext } from "./MapContext";
import { MapOverlay } from "./MapOverlay";
import { MapControls } from "./controls/MapControls";

export type MapProps = PropsWithChildren<{
  className?: string;
  mapClassName?: string;
  mapStyle?: string;
  mapStylePreset?: MapStylePreset;
  labelLanguage?: "fr" | "local";
  theme?: MapTheme;
  stylePreset?: UiStylePreset;
  accentColor?: string;
  initialViewState: ViewState;
  viewState?: ViewState;
  onViewStateChange?: (v: ViewState) => void;
  onLoad?: (map: maplibregl.Map) => void;
}>;

function isSameView(a: ViewState, b: ViewState) {
  return (
    a.center[0] === b.center[0] &&
    a.center[1] === b.center[1] &&
    a.zoom === b.zoom &&
    (a.bearing ?? 0) === (b.bearing ?? 0) &&
    (a.pitch ?? 0) === (b.pitch ?? 0)
  );
}

function readViewState(map: maplibregl.Map): ViewState {
  return {
    center: [map.getCenter().lng, map.getCenter().lat],
    zoom: map.getZoom(),
    bearing: map.getBearing(),
    pitch: map.getPitch(),
  };
}

function applyLanguageLabels(map: maplibregl.Map, lang: "fr" | "local") {
  if (lang === "local") return;

  const style = map.getStyle();
  if (!style?.layers) return;

  for (const layer of style.layers) {
    if (layer.type !== "symbol" || !layer.layout) continue;
    if (!Object.prototype.hasOwnProperty.call(layer.layout, "text-field")) continue;

    map.setLayoutProperty(layer.id, "text-field", [
      "coalesce",
      ["get", "name:fr"],
      ["get", "name_fr"],
      ["get", "name"],
    ]);
  }
}

function getThemeVars(theme: MapTheme, accentColor: string): CSSProperties {
  return {
    "--map-accent": accentColor,
    "--map-surface":
      theme === "dark" ? "rgba(15,23,42,0.82)" : "rgba(255,255,255,0.78)",
    "--map-surface-strong": theme === "dark" ? "#0f172a" : "#ffffff",
    "--map-border":
      theme === "dark" ? "rgba(148,163,184,0.35)" : "rgba(15,23,42,0.12)",
    "--map-text": theme === "dark" ? "#e2e8f0" : "#0f172a",
    "--map-text-muted": theme === "dark" ? "#94a3b8" : "#475569",
    "--map-overlay":
      theme === "dark" ? "rgba(2,6,23,0.74)" : "rgba(255,255,255,0.84)",
  } as CSSProperties;
}

function MapRoot({
  className,
  mapClassName,
  children,
  mapStyle,
  mapStylePreset = "light",
  labelLanguage = "fr",
  theme = "light",
  stylePreset = "glassy",
  accentColor = "#0ea5e9",
  initialViewState,
  viewState,
  onViewStateChange,
  onLoad,
}: MapProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const homeViewRef = useRef<ViewState>(initialViewState);
  const [mapInstance, setMapInstance] = useState<maplibregl.Map | null>(null);

  const [internalView, setInternalView] = useState<ViewState>(initialViewState);
  const isControlled = viewState !== undefined;
  const currentView = viewState ?? internalView;
  const resolvedStyle = mapStyle ?? MAP_STYLE_BY_PRESET[mapStylePreset];

  // Refs so the one-time useEffect always reads the latest prop values
  const isControlledRef = useRef(isControlled);
  isControlledRef.current = isControlled;
  const onViewStateChangeRef = useRef(onViewStateChange);
  onViewStateChangeRef.current = onViewStateChange;

  useEffect(() => {
    if (!canvasRef.current || mapRef.current) return;

    const m = new maplibregl.Map({
      container: canvasRef.current,
      style: resolvedStyle,
      center: currentView.center,
      zoom: currentView.zoom,
      bearing: currentView.bearing ?? 0,
      pitch: currentView.pitch ?? 0,
      attributionControl: false,
    });

    mapRef.current = m;
    setMapInstance(m);
    m.on("load", () => {
      applyLanguageLabels(m, labelLanguage);
      onLoad?.(m);
    });

    const onMove = () => {
      const next = readViewState(m);

      if (!isControlledRef.current) setInternalView(next);

      onViewStateChangeRef.current?.(next);
    };

    m.on("move", onMove);

    const ro = new ResizeObserver(() => m.resize());
    if (hostRef.current) ro.observe(hostRef.current);

    return () => {
      ro.disconnect();
      m.off("move", onMove);
      m.remove();
      mapRef.current = null;
      setMapInstance(null);
    };
  }, []);

  useEffect(() => {
    const m = mapRef.current;
    if (!m) return;

    const live = readViewState(m);
    if (isSameView(live, currentView)) return;

    m.jumpTo({
      center: currentView.center,
      zoom: currentView.zoom,
      bearing: currentView.bearing ?? 0,
      pitch: currentView.pitch ?? 0,
    });
  }, [currentView]);

  useEffect(() => {
    const m = mapRef.current;
    if (!m) return;
    m.setStyle(resolvedStyle);
  }, [resolvedStyle]);

  useEffect(() => {
    const m = mapRef.current;
    if (!m || labelLanguage !== "fr") return;

    const onStyleData = () => applyLanguageLabels(m, labelLanguage);
    m.on("styledata", onStyleData);
    applyLanguageLabels(m, labelLanguage);

    return () => {
      m.off("styledata", onStyleData);
    };
  }, [labelLanguage, resolvedStyle]);

  const ctxValue = useMemo(
    () => ({
      map: mapInstance,
      viewState: currentView,
      homeView: homeViewRef.current,
      setViewState: (v: ViewState) => {
        if (!isControlled) setInternalView(v);
        onViewStateChange?.(v);
      },
    }),
    [currentView, isControlled, mapInstance, onViewStateChange],
  );

  const vars = useMemo(() => getThemeVars(theme, accentColor), [theme, accentColor]);

  return (
    <MapContext.Provider value={ctxValue}>
      <div
        ref={hostRef}
        style={vars}
        data-theme={theme}
        className={cn(
          "relative overflow-hidden rounded-2xl border shadow-[0_8px_30px_rgb(0_0_0/0.12)]",
          "border-[var(--map-border)]",
          stylePreset === "glassy" &&
            "bg-[var(--map-surface)] backdrop-blur supports-[backdrop-filter]:bg-[var(--map-surface)]",
          stylePreset === "minimal" && "bg-[var(--map-surface-strong)]",
          className,
        )}
      >
        <div ref={canvasRef} className={cn("h-full w-full", mapClassName)} />
        <div className="pointer-events-none absolute inset-0 z-10">{children}</div>
      </div>
    </MapContext.Provider>
  );
}

export const Map = Object.assign(MapRoot, {
  Controls: MapControls,
  Overlay: MapOverlay,
});
