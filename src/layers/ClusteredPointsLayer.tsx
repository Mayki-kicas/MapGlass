"use client";

import { useEffect, useMemo } from "react";
import type { FeatureCollection, Point } from "geojson";
import type maplibregl from "maplibre-gl";
import { useMapContext } from "../map/MapContext";

export type ClusterPoint = {
  id: string;
  lng: number;
  lat: number;
  [key: string]: unknown;
};

export type ClusterPointClickPayload = {
  map: maplibregl.Map;
  lngLat: [number, number];
  properties: Record<string, unknown>;
};

export type ClusteredPointsLayerProps = {
  id?: string;
  points: ClusterPoint[];
  clusterRadius?: number;
  clusterMaxZoom?: number;
  clusterColor?: string;
  pointColor?: string;
  strokeColor?: string;
  onPointClick?: (payload: ClusterPointClickPayload) => void;
};

type LayerIds = {
  source: string;
  clusters: string;
  count: string;
  points: string;
};

function buildLayerIds(baseId: string): LayerIds {
  return {
    source: `${baseId}-source`,
    clusters: `${baseId}-clusters`,
    count: `${baseId}-count`,
    points: `${baseId}-point`,
  };
}

function toFeatureCollection(points: ClusterPoint[]): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",
    features: points.map((point) => ({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [point.lng, point.lat],
      },
      properties: point,
    })),
  };
}

function ensureSourceAndLayers({
  map,
  ids,
  data,
  clusterRadius,
  clusterMaxZoom,
  clusterColor,
  pointColor,
  strokeColor,
}: {
  map: maplibregl.Map;
  ids: LayerIds;
  data: FeatureCollection<Point>;
  clusterRadius: number;
  clusterMaxZoom: number;
  clusterColor: string;
  pointColor: string;
  strokeColor: string;
}) {
  const source = map.getSource(ids.source) as maplibregl.GeoJSONSource | undefined;

  if (source) {
    source.setData(data);
    return;
  }

  map.addSource(ids.source, {
    type: "geojson",
    data,
    cluster: true,
    clusterRadius,
    clusterMaxZoom,
  });

  map.addLayer({
    id: ids.clusters,
    type: "circle",
    source: ids.source,
    filter: ["has", "point_count"],
    paint: {
      "circle-color": clusterColor,
      "circle-stroke-color": strokeColor,
      "circle-stroke-width": 2,
      "circle-radius": ["step", ["get", "point_count"], 14, 20, 18, 50, 22],
    },
  });

  map.addLayer({
    id: ids.count,
    type: "symbol",
    source: ids.source,
    filter: ["has", "point_count"],
    layout: {
      "text-field": ["get", "point_count_abbreviated"],
      "text-size": 11,
    },
    paint: {
      "text-color": "#ffffff",
    },
  });

  map.addLayer({
    id: ids.points,
    type: "circle",
    source: ids.source,
    filter: ["!", ["has", "point_count"]],
    paint: {
      "circle-color": pointColor,
      "circle-stroke-color": strokeColor,
      "circle-stroke-width": 2,
      "circle-radius": 6,
    },
  });
}

function removeSourceAndLayers(map: maplibregl.Map, ids: LayerIds) {
  if (map.getLayer(ids.count)) map.removeLayer(ids.count);
  if (map.getLayer(ids.clusters)) map.removeLayer(ids.clusters);
  if (map.getLayer(ids.points)) map.removeLayer(ids.points);
  if (map.getSource(ids.source)) map.removeSource(ids.source);
}

export function ClusteredPointsLayer({
  id = "points-cluster",
  points,
  clusterRadius = 50,
  clusterMaxZoom = 13,
  clusterColor = "#0284c7",
  pointColor = "#0ea5e9",
  strokeColor = "#ffffff",
  onPointClick,
}: ClusteredPointsLayerProps) {
  const { map } = useMapContext();

  const ids = useMemo(() => buildLayerIds(id), [id]);
  const data = useMemo(() => toFeatureCollection(points), [points]);

  useEffect(() => {
    if (!map) return;

    const upsert = () => {
      ensureSourceAndLayers({
        map,
        ids,
        data,
        clusterRadius,
        clusterMaxZoom,
        clusterColor,
        pointColor,
        strokeColor,
      });
    };

    const onClusterClick = (event: maplibregl.MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature) return;

      const clusterId = Number(feature.properties?.cluster_id);
      const source = map.getSource(ids.source) as maplibregl.GeoJSONSource | undefined;
      if (!source || Number.isNaN(clusterId)) return;

      source
        .getClusterExpansionZoom(clusterId)
        .then((zoom) => {
          const point = feature.geometry as Point;
          map.easeTo({
            center: point.coordinates as [number, number],
            zoom,
            duration: 280,
          });
        })
        .catch((err) => console.error("[ClusteredPointsLayer] getClusterExpansionZoom:", err));
    };

    const onPointLayerClick = (event: maplibregl.MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature) return;

      const point = feature.geometry as Point;
      onPointClick?.({
        map,
        lngLat: point.coordinates as [number, number],
        properties: (feature.properties ?? {}) as Record<string, unknown>,
      });
    };

    const onEnter = () => {
      map.getCanvas().style.cursor = "pointer";
    };

    const onLeave = () => {
      map.getCanvas().style.cursor = "";
    };

    const onStyleData = () => {
      if (!map.getLayer(ids.clusters) || !map.getLayer(ids.points)) {
        upsert();
      }
    };

    upsert();
    map.on("click", ids.clusters, onClusterClick);
    map.on("click", ids.points, onPointLayerClick);
    map.on("mouseenter", ids.clusters, onEnter);
    map.on("mouseleave", ids.clusters, onLeave);
    map.on("mouseenter", ids.points, onEnter);
    map.on("mouseleave", ids.points, onLeave);
    map.on("styledata", onStyleData);

    return () => {
      map.off("click", ids.clusters, onClusterClick);
      map.off("click", ids.points, onPointLayerClick);
      map.off("mouseenter", ids.clusters, onEnter);
      map.off("mouseleave", ids.clusters, onLeave);
      map.off("mouseenter", ids.points, onEnter);
      map.off("mouseleave", ids.points, onLeave);
      map.off("styledata", onStyleData);
      removeSourceAndLayers(map, ids);
    };
  }, [clusterColor, clusterMaxZoom, clusterRadius, data, ids, map, onPointClick, pointColor, strokeColor]);

  return null;
}
