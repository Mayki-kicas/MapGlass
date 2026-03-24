"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ClusteredPointsLayer,
  FitAllButton,
  Map as MapView,
  Marker,
  Popup,
  ResetViewButton,
  ViewportBadge,
  ZoomControl,
  type ViewState,
} from "mapglass";
import type maplibregl from "maplibre-gl";

type Poi = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  category: "primary" | "secondary" | "danger";
};

const INITIAL_VIEW: ViewState = {
  center: [2.3522, 48.8566],
  zoom: 10.5,
};

const HOME_VIEW: ViewState = {
  center: [2.2137, 46.2276],
  zoom: 5.2,
};

async function fetchPois(): Promise<Poi[]> {
  const response = await fetch("/api/pois");
  if (!response.ok) {
    throw new Error("Unable to fetch POIs");
  }
  const payload: { points: Poi[] } = await response.json();
  return payload.points;
}

function focusOnPoi(map: maplibregl.Map | null, lngLat: [number, number]) {
  if (!map) return;
  map.stop();
  map.flyTo({
    center: lngLat,
    zoom: Math.max(map.getZoom(), 13.8),
    speed: 1.8,
    curve: 1.05,
    essential: true,
  });
}

export function PoiMap() {
  const [selected, setSelected] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [search, setSearch] = useState("");
  const [clusterMode, setClusterMode] = useState(true);

  const { data, isPending, isError } = useQuery({
    queryKey: ["pois"],
    queryFn: fetchPois,
  });

  const pois = data ?? [];

  const searchQuery = search.trim().toLowerCase();

  const filteredPois = useMemo(
    () =>
      pois.filter(
        (poi) =>
          searchQuery.length === 0 ||
          poi.name.toLowerCase().includes(searchQuery) ||
          poi.id.toLowerCase().includes(searchQuery),
      ),
    [pois, searchQuery],
  );

  const selectedPoi = useMemo(
    () => filteredPois.find((poi) => poi.id === selected) ?? null,
    [filteredPois, selected],
  );

  const pointsForFit = useMemo(
    () => filteredPois.map((poi) => [poi.lng, poi.lat] as [number, number]),
    [filteredPois],
  );

  const useClusters = clusterMode && filteredPois.length >= 10;

  return (
    <section className="space-y-3">
      <header className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Points of interest</h2>
            <p className="text-sm text-slate-600">Search, clusters, and popup.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setClusterMode((v) => !v)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm shadow-sm transition hover:bg-slate-50"
            >
              Clusters {clusterMode ? "on" : "off"}
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm shadow-sm transition hover:bg-slate-50"
            >
              {darkMode ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </div>

        <div className="mt-3 grid gap-2 md:grid-cols-[1fr_auto]">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or ID…"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-sky-300 transition focus:ring"
          />
          <button
            type="button"
            onClick={() => setSearch("")}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm transition hover:bg-slate-50"
          >
            Clear
          </button>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
            {filteredPois.length} results
          </span>
          {search.trim().length > 0 ? (
            <span className="rounded-full bg-sky-50 px-2.5 py-1 text-sky-700">
              &ldquo;{search.trim()}&rdquo;
            </span>
          ) : null}
        </div>

        {isPending ? <p className="mt-2 text-sm text-slate-500">Loading…</p> : null}
        {isError ? <p className="mt-2 text-sm text-rose-600">Failed to load POIs.</p> : null}
      </header>

      <MapView
        className="h-[560px]"
        initialViewState={INITIAL_VIEW}
        mapStylePreset={darkMode ? "dark" : "light"}
        theme={darkMode ? "dark" : "light"}
        stylePreset="glassy"
        accentColor="#0284c7"
      >
        <MapView.Controls position="top-right">
          <ZoomControl />
          <FitAllButton points={pointsForFit} maxZoom={11.5} />
          <ResetViewButton to={HOME_VIEW} />
        </MapView.Controls>

        <MapView.Overlay position="bottom-left">
          <ViewportBadge />
        </MapView.Overlay>

        {selectedPoi ? (
          <MapView.Overlay position="bottom-right">
            <div className="pointer-events-auto rounded-xl border border-[var(--map-border)] bg-[var(--map-surface)] px-3 py-2 text-xs text-[var(--map-text)] shadow backdrop-blur">
              <span className="font-medium">{selectedPoi.name}</span>
            </div>
          </MapView.Overlay>
        ) : null}

        {useClusters ? (
          <ClusteredPointsLayer
            points={filteredPois.map((poi) => ({
              id: poi.id,
              lat: poi.lat,
              lng: poi.lng,
              name: poi.name,
              category: poi.category,
            }))}
            onPointClick={({ map, properties }) => {
              const id = String(properties.id ?? "");
              const poi = filteredPois.find((item) => item.id === id);
              if (!poi) return;
              setSelected(poi.id);
              focusOnPoi(map, [poi.lng, poi.lat]);
            }}
          />
        ) : (
          filteredPois.map((poi) => (
            <Marker
              key={poi.id}
              lngLat={[poi.lng, poi.lat]}
              variant={poi.category}
              onClick={({ map, lngLat }) => {
                setSelected((current) => (current === poi.id ? null : poi.id));
                focusOnPoi(map, lngLat);
              }}
            />
          ))
        )}

        {selectedPoi ? (
          <Marker
            lngLat={[selectedPoi.lng, selectedPoi.lat]}
            variant="primary"
            className="h-5 w-5 ring-[6px]"
            onClick={({ map, lngLat }) => focusOnPoi(map, lngLat)}
          >
            <Popup
              open
              title={selectedPoi.name}
              description={`${selectedPoi.lat.toFixed(4)}, ${selectedPoi.lng.toFixed(4)}`}
            >
              <div className="mt-3 space-y-3 text-xs text-[var(--map-text-muted)]">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-md border border-[var(--map-border)] px-2 py-1">
                    Lat: {selectedPoi.lat.toFixed(5)}
                  </div>
                  <div className="rounded-md border border-[var(--map-border)] px-2 py-1">
                    Lng: {selectedPoi.lng.toFixed(5)}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="rounded-md border border-[var(--map-border)] px-2.5 py-1.5 text-[var(--map-text)] transition hover:brightness-110"
                    onClick={() => setSelected(null)}
                  >
                    Close
                  </button>
                  <a
                    href={`https://www.google.com/maps?q=${selectedPoi.lat},${selectedPoi.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md border border-sky-400 bg-sky-500/10 px-2.5 py-1.5 text-sky-500 transition hover:bg-sky-500/20"
                  >
                    Directions
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ) : null}
      </MapView>
    </section>
  );
}
