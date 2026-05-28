// lib/algorithms/aStar.ts — A* pathfinding for fastest route to a barangay.
// Pure function: no side effects, no store access, no async.
//
// Solves: "What is the fastest passable route from the operations center
// to a specific barangay right now?"
// Heuristic: haversine distance / avg speed — admissible (never overestimates).

import type { AStarInput, AStarResult, Coordinate, RoadStatus } from '@/types';
import { aStarHeuristic } from '@/lib/graph/heuristics';

interface NodeInfo {
  g: number;         // cost so far from source
  h: number;         // heuristic estimate to target
  f: number;         // g + h
  parent: string | null;
  parentEdgeStatus: RoadStatus;
}

export function runAStar(
  input: AStarInput,
  nodeNames: Map<string, string>,
  avgSpeedKmH = 30,
): AStarResult {
  const { graph, sourceId, targetId, coordinates } = input;

  // Edge case: already at destination
  if (sourceId === targetId) {
    return {
      path: [sourceId],
      totalMinutes: 0,
      totalKm: 0,
      hops: [
        {
          nodeId: sourceId,
          nodeName: nodeNames.get(sourceId) ?? sourceId,
          roadStatus: 'passable',
          cumulativeMinutes: 0,
        },
      ],
      explanation: 'Already at the destination.',
    };
  }

  const targetCoord = coordinates.get(targetId);
  if (!targetCoord) {
    return {
      path: [],
      totalMinutes: 0,
      totalKm: 0,
      hops: [],
      explanation: 'Target barangay coordinates not found.',
    };
  }

  const sourceCoord = coordinates.get(sourceId) ?? ({ lat: 0, lng: 0 } as Coordinate);
  const h0 = aStarHeuristic(sourceCoord, targetCoord, avgSpeedKmH);

  const nodeInfo = new Map<string, NodeInfo>([
    [sourceId, { g: 0, h: h0, f: h0, parent: null, parentEdgeStatus: 'passable' }],
  ]);
  const openSet = new Set<string>([sourceId]);
  const closedSet = new Set<string>();

  while (openSet.size > 0) {
    // Pick node with lowest f in open set
    let current = '';
    let lowestF = Infinity;
    for (const id of openSet) {
      const info = nodeInfo.get(id);
      if (info && info.f < lowestF) {
        lowestF = info.f;
        current = id;
      }
    }

    if (!current) break;

    if (current === targetId) break;

    openSet.delete(current);
    closedSet.add(current);

    const currentInfo = nodeInfo.get(current)!;

    for (const neighbor of graph.get(current) ?? []) {
      if (closedSet.has(neighbor.neighborId)) continue;

      const tentativeG = currentInfo.g + neighbor.weight;
      const existingInfo = nodeInfo.get(neighbor.neighborId);

      if (!existingInfo || tentativeG < existingInfo.g) {
        const neighborCoord =
          coordinates.get(neighbor.neighborId) ?? ({ lat: 0, lng: 0 } as Coordinate);
        const h = aStarHeuristic(neighborCoord, targetCoord, avgSpeedKmH);

        nodeInfo.set(neighbor.neighborId, {
          g: tentativeG,
          h,
          f: tentativeG + h,
          parent: current,
          parentEdgeStatus: 'passable',
        });
        openSet.add(neighbor.neighborId);
      }
    }
  }

  // Reconstruct path
  const path: string[] = [];
  let cursor: string | null = targetId;
  while (cursor !== null) {
    path.unshift(cursor);
    cursor = nodeInfo.get(cursor)?.parent ?? null;
  }

  if (path[0] !== sourceId) {
    return {
      path: [],
      totalMinutes: 0,
      totalKm: 0,
      hops: [],
      explanation: `No passable route found to ${nodeNames.get(targetId) ?? targetId}. All connecting roads are blocked or flooded.`,
    };
  }

  const totalMinutes = nodeInfo.get(targetId)?.g ?? 0;
  const totalKm = (totalMinutes / 60) * avgSpeedKmH;

  const hops = path.map((nodeId) => ({
    nodeId,
    nodeName: nodeNames.get(nodeId) ?? nodeId,
    roadStatus: 'passable' as RoadStatus,
    cumulativeMinutes: nodeInfo.get(nodeId)?.g ?? 0,
  }));

  const roadCount = path.length - 1;
  const explanation = `Fastest route: ${Math.round(totalMinutes)} min via ${roadCount} road${roadCount !== 1 ? 's' : ''} (${totalKm.toFixed(1)} km). Avoids all blocked and flooded roads.`;

  return { path, totalMinutes, totalKm, hops, explanation };
}
