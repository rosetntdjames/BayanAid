import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, Path, Group, DashPathEffect, Circle } from '@shopify/react-native-skia';
import { useOperationStore } from '@/stores/useOperationStore';
import { Colors } from '@/constants/colors';

interface LayerFlags {
  flood: boolean;
  danger: boolean;
  mst: boolean;
  route: boolean;
}

interface Props {
  region?: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  dimensions?: {
    width: number;
    height: number;
  };
  layers?: LayerFlags;
}

const DEFAULT_REGION = {
  latitude: 14.5995,
  longitude: 120.9842,
  latitudeDelta: 0.1,
  longitudeDelta: 0.1,
};

const DEFAULT_LAYERS: LayerFlags = {
  flood: true,
  danger: true,
  mst: true,
  route: true,
};

// Regular hexagon path (flat-top orientation)
const getHexagonPath = (cx: number, cy: number, r: number): string => {
  let d = '';
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 180) * (i * 60 - 30);
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
  }
  return d + ' Z';
};

export function MapOverlay({ region, dimensions, layers = DEFAULT_LAYERS }: Props) {
  const { barangays, roads, mstResult, routeResult } = useOperationStore();

  const activeRegion = region ?? DEFAULT_REGION;
  const { width, height } = dimensions ?? { width: 400, height: 600 };

  const normalizeLat = (lat: number): number => {
    const minLat = activeRegion.latitude - activeRegion.latitudeDelta / 2;
    return height - ((lat - minLat) / activeRegion.latitudeDelta) * height;
  };

  const normalizeLng = (lng: number): number => {
    const minLng = activeRegion.longitude - activeRegion.longitudeDelta / 2;
    return ((lng - minLng) / activeRegion.longitudeDelta) * width;
  };

  const getRoadColor = (status: string, isMst: boolean, isRoute: boolean): string => {
    if (isRoute && layers.route) return Colors.activeRoute;
    if (isMst && layers.mst) return Colors.mstEdge;
    switch (status) {
      case 'passable': return Colors.success;
      case 'damaged': return Colors.accent;
      case 'flooded':
      case 'blocked': return Colors.danger;
      default: return Colors.muted;
    }
  };

  const getRoadWidth = (isMst: boolean, isRoute: boolean): number => {
    if (isRoute && layers.route) return 5;
    if (isMst && layers.mst) return 5;
    return 2.5;
  };

  const getFloodFill = (level: string): string => {
    if (!layers.flood) return 'transparent';
    switch (level) {
      case 'knee': return Colors.floodLight;
      case 'chest': return Colors.floodDeep;
      case 'impassable': return Colors.dangerZone;
      default: return 'transparent';
    }
  };

  // Border color: use worst connected road status
  const getBorderColor = (barangayId: string): string => {
    const connectedRoads = [...roads.values()].filter(
      (r) => r.sourceId === barangayId || r.targetId === barangayId,
    );
    if (connectedRoads.some((r) => r.status === 'blocked' || r.status === 'flooded')) {
      return Colors.danger;
    }
    if (connectedRoads.some((r) => r.status === 'damaged')) {
      return Colors.accent;
    }
    return Colors.success;
  };

  const now = Date.now();

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Canvas style={StyleSheet.absoluteFill}>

        {/* ── Road Edges ── */}
        {[...roads.values()].map((road) => {
          const source = barangays.get(road.sourceId);
          const target = barangays.get(road.targetId);
          if (!source || !target) return null;

          const sx = normalizeLng(source.coordinate.lng);
          const sy = normalizeLat(source.coordinate.lat);
          const tx = normalizeLng(target.coordinate.lng);
          const ty = normalizeLat(target.coordinate.lat);

          const isMstEdge = !!(layers.mst && mstResult?.mstEdges.some((e) => e.id === road.id));
          const isRouteEdge = !!(layers.route && routeResult?.path && (
            (routeResult.path.indexOf(road.sourceId) !== -1 &&
              routeResult.path.indexOf(road.targetId) === routeResult.path.indexOf(road.sourceId) + 1) ||
            (routeResult.path.indexOf(road.targetId) !== -1 &&
              routeResult.path.indexOf(road.sourceId) === routeResult.path.indexOf(road.targetId) + 1)
          ));

          const color = getRoadColor(road.status, isMstEdge, isRouteEdge);
          const strokeWidth = getRoadWidth(isMstEdge, isRouteEdge);

          return (
            <Group key={road.id}>
              {/* Glow halo for MST/route edges */}
              {(isMstEdge || isRouteEdge) && (
                <Path
                  path={`M ${sx} ${sy} L ${tx} ${ty}`}
                  color={color}
                  style="stroke"
                  strokeWidth={strokeWidth + 6}
                  opacity={0.15}
                />
              )}
              <Path
                path={`M ${sx} ${sy} L ${tx} ${ty}`}
                color={color}
                style="stroke"
                strokeWidth={strokeWidth}
              >
                {road.status === 'damaged' && !isMstEdge && !isRouteEdge && (
                  <DashPathEffect intervals={[6, 4]} />
                )}
              </Path>
            </Group>
          );
        })}

        {/* ── Barangay Hex Nodes ── */}
        {[...barangays.values()].map((b) => {
          const cx = normalizeLng(b.coordinate.lng);
          const cy = normalizeLat(b.coordinate.lat);
          const r = 22;
          const borderColor = getBorderColor(b.id);
          const floodFill = getFloodFill(b.floodLevel);
          const isOpsCenter = [...barangays.values()].indexOf(b) === 0;
          const recentReport = b.lastReportAt && (now - new Date(b.lastReportAt).getTime()) < 30 * 60 * 1000;

          return (
            <Group key={b.id}>
              {/* Amber pulse ring for recent reports (<30 min) */}
              {recentReport && (
                <Path
                  path={getHexagonPath(cx, cy, r + 7)}
                  color={Colors.accent}
                  style="stroke"
                  strokeWidth={1.5}
                  opacity={0.5}
                />
              )}
              {/* Danger zone fill for high urgency — only if danger layer on */}
              {layers.danger && b.urgencyScore >= 85 && (
                <Path
                  path={getHexagonPath(cx, cy, r + 3)}
                  color={Colors.dangerZone}
                  style="fill"
                />
              )}
              {/* Flood fill */}
              <Path
                path={getHexagonPath(cx, cy, r)}
                color={floodFill}
                style="fill"
              />
              {/* Border (based on road status) */}
              <Path
                path={getHexagonPath(cx, cy, r)}
                color={borderColor}
                style="stroke"
                strokeWidth={2}
              />
              {/* Ops center — filled inner dot */}
              {isOpsCenter && (
                <Circle cx={cx} cy={cy} r={4} color={Colors.accent} style="fill" />
              )}
            </Group>
          );
        })}
      </Canvas>
    </View>
  );
}
