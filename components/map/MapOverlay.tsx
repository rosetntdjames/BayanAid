import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, Path, Group, DashPathEffect } from '@shopify/react-native-skia';
import { useOperationStore } from '@/stores/useOperationStore';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { BarangayNode, RoadEdge } from '@/types';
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
}

const DEFAULT_REGION = {
  latitude: 14.5995,
  longitude: 120.9842,
  latitudeDelta: 0.1,
  longitudeDelta: 0.1,
};

// Hexagon path generator
const getHexagonPath = (cx: number, cy: number, r: number) => {
  let path = `M ${cx} ${cy - r}`;
  for (let i = 1; i < 6; i++) {
    const angle = (Math.PI / 180) * (i * 60 - 90);
    path += ` L ${cx + r * Math.cos(angle)} ${cy + r * Math.sin(angle)}`;
  }
  return path + ' Z';
};

export function MapOverlay({ region, dimensions }: Props) {
  const { barangays, roads, mstResult, routeResult } = useOperationStore();

  const activeRegion = region || DEFAULT_REGION;
  const { width, height } = dimensions || { width: 400, height: 600 };

  const normalizeLat = (lat: number) => {
    const minLat = activeRegion.latitude - activeRegion.latitudeDelta / 2;
    return height - ((lat - minLat) / activeRegion.latitudeDelta) * height;
  };

  const normalizeLng = (lng: number) => {
    const minLng = activeRegion.longitude - activeRegion.longitudeDelta / 2;
    return ((lng - minLng) / activeRegion.longitudeDelta) * width;
  };

  const getRoadColor = (status: string) => {
    switch (status) {
      case 'passable': return Colors.success;
      case 'damaged': return Colors.accent;
      default: return Colors.danger;
    }
  };

  const getFloodColor = (level: string) => {
    switch (level) {
      case 'knee': return Colors.floodLight;
      case 'chest': return Colors.floodDeep;
      case 'impassable': return Colors.dangerZone;
      default: return 'transparent';
    }
  };

  const getBorderColor = (level: string) => {
    if (level === 'none') return Colors.success;
    if (level === 'knee') return Colors.accent;
    return Colors.danger;
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Canvas style={StyleSheet.absoluteFill}>
        {/* Draw Roads */}
        {[...roads.values()].map((road) => {
          const source = barangays.get(road.sourceId);
          const target = barangays.get(road.targetId);
          if (!source || !target) return null;

          const sx = normalizeLng(source.coordinate.lng);
          const sy = normalizeLat(source.coordinate.lat);
          const tx = normalizeLng(target.coordinate.lng);
          const ty = normalizeLat(target.coordinate.lat);

          const isMstEdge = mstResult?.mstEdges.some((e) => e.id === road.id);
          
          // Check if this road is part of the active A* path
          const isRouteEdge = routeResult?.path && (
            (routeResult.path.indexOf(road.sourceId) !== -1 && routeResult.path.indexOf(road.targetId) === routeResult.path.indexOf(road.sourceId) + 1) ||
            (routeResult.path.indexOf(road.targetId) !== -1 && routeResult.path.indexOf(road.sourceId) === routeResult.path.indexOf(road.targetId) + 1)
          );

          return (
            <Group key={road.id}>
              {isMstEdge && (
                <Path
                  path={`M ${sx} ${sy} L ${tx} ${ty}`}
                  color={Colors.mstEdge}
                  style="stroke"
                  strokeWidth={6}
                  opacity={0.3}
                />
              )}
              {isRouteEdge && (
                <Path
                  path={`M ${sx} ${sy} L ${tx} ${ty}`}
                  color={Colors.activeRoute}
                  style="stroke"
                  strokeWidth={6}
                  opacity={0.5}
                />
              )}
              <Path
                path={`M ${sx} ${sy} L ${tx} ${ty}`}
                color={getRoadColor(road.status)}
                style="stroke"
                strokeWidth={3}
              >
                {road.status === 'damaged' && <DashPathEffect intervals={[5, 5]} />}
              </Path>
            </Group>
          );
        })}

        {/* Draw Barangays */}
        {[...barangays.values()].map((b) => {
          const cx = normalizeLng(b.coordinate.lng);
          const cy = normalizeLat(b.coordinate.lat);
          const r = 24;

          return (
            <Group key={b.id}>
              {/* Pulse effect if critical */}
              {b.urgencyScore > 80 && (
                <Path
                  path={getHexagonPath(cx, cy, r + 4)}
                  color={Colors.accent}
                  style="stroke"
                  strokeWidth={1}
                  opacity={0.4}
                />
              )}
              <Path
                path={getHexagonPath(cx, cy, r)}
                color={getFloodColor(b.floodLevel)}
                style="fill"
              />
              <Path
                path={getHexagonPath(cx, cy, r)}
                color={getBorderColor(b.floodLevel)}
                style="stroke"
                strokeWidth={2}
              />
            </Group>
          );
        })}
      </Canvas>
    </View>
  );
}
