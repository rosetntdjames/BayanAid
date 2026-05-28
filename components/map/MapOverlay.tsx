import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, Path, Group, DashPathEffect } from '@shopify/react-native-skia';
import { useOperationStore } from '@/stores/useOperationStore';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { BarangayNode, RoadEdge } from '@/types';
// For demo, we just use a static coordinate mapping function to SVG space
// In a real app with react-native-maps, we'd use MapView's projection functions.

const MAP_WIDTH = 400;
const MAP_HEIGHT = 600;

// Simple coordinate normalization for our demo bounds
const normalizeLat = (lat: number) => {
  const minLat = 11.58;
  const maxLat = 11.64;
  return MAP_HEIGHT - ((lat - minLat) / (maxLat - minLat)) * MAP_HEIGHT;
};

const normalizeLng = (lng: number) => {
  const minLng = 125.40;
  const maxLng = 125.46;
  return ((lng - minLng) / (maxLng - minLng)) * MAP_WIDTH;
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

export function MapOverlay() {
  const { barangays, roads, mstResult, routeResult } = useOperationStore();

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

  const getBorderColor = (status: string) => {
    // simplified status logic for border
    return Colors.border;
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
              {/* Report age pulsing ring could go here */}
              <Path
                path={getHexagonPath(cx, cy, r)}
                color={getFloodColor(b.floodLevel)}
                style="fill"
              />
              <Path
                path={getHexagonPath(cx, cy, r)}
                color={getBorderColor('normal')}
                style="stroke"
                strokeWidth={2}
              />
              {/* Additional node details omitted for brevity in demo overlay */}
            </Group>
          );
        })}
      </Canvas>
    </View>
  );
}
