// lib/algorithms/aStarVisualizer.ts — Visualizer for A* pathfinding.
// Never called in production logic paths.

import type { AStarInput, VisualizerStep } from '@/types';
import { aStarHeuristic } from '@/lib/graph/heuristics';

export function buildAStarVisualizerSteps(
  input: AStarInput,
  nodeNames: Map<string, string>,
  avgSpeedKmH = 30,
): VisualizerStep[] {
  const steps: VisualizerStep[] = [];
  const { graph, sourceId, targetId, coordinates } = input;

  const sourceName = nodeNames.get(sourceId) ?? sourceId;
  const targetName = nodeNames.get(targetId) ?? targetId;
  const targetCoord = coordinates.get(targetId) ?? { lat: 0, lng: 0 };

  steps.push({
    type: 'init',
    label: `Finding fastest route from ${sourceName} to ${targetName}. Haversine heuristic guides the search — we always expand the node most likely to lead to the shortest path.`,
    highlightNodeIds: [sourceId, targetId],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: { source: sourceId, target: targetId },
  });

  // Simulate A* expansion for visualization (limited iterations)
  const gScore = new Map<string, number>([[sourceId, 0]]);
  const openSet = new Set<string>([sourceId]);
  const expanded: string[] = [];
  let iteration = 0;

  while (openSet.size > 0 && iteration < 15) {
    iteration++;

    // Find lowest f-score node
    let current = '';
    let lowestF = Infinity;
    for (const id of openSet) {
      const g = gScore.get(id) ?? Infinity;
      const coord = coordinates.get(id) ?? { lat: 0, lng: 0 };
      const h = aStarHeuristic(coord, targetCoord, avgSpeedKmH);
      const f = g + h;
      if (f < lowestF) {
        lowestF = f;
        current = id;
      }
    }

    if (!current || current === targetId) break;

    openSet.delete(current);
    expanded.push(current);

    const g = gScore.get(current) ?? 0;
    const coord = coordinates.get(current) ?? { lat: 0, lng: 0 };
    const h = aStarHeuristic(coord, targetCoord, avgSpeedKmH);
    const currentName = nodeNames.get(current) ?? current;

    steps.push({
      type: 'expand',
      label: `Expanding ${currentName} — g=${g.toFixed(1)} min traveled, h=${h.toFixed(1)} min estimated remaining, f=${(g + h).toFixed(1)} min total estimate.`,
      highlightNodeIds: [current],
      highlightEdgeIds: [],
      activeEdgeIds: [...expanded],
      completedEdgeIds: [],
      metadata: { node: current, g, h, f: g + h },
    });

    for (const neighbor of graph.get(current) ?? []) {
      const tentativeG = g + neighbor.weight;
      if ((gScore.get(neighbor.neighborId) ?? Infinity) > tentativeG) {
        gScore.set(neighbor.neighborId, tentativeG);
        openSet.add(neighbor.neighborId);
      }
    }
  }

  steps.push({
    type: 'complete',
    label: `Search complete after examining ${expanded.length} node${expanded.length !== 1 ? 's' : ''}. Reconstructing path back from ${targetName} to ${sourceName} by following parent pointers.`,
    highlightNodeIds: [sourceId, targetId],
    highlightEdgeIds: [],
    activeEdgeIds: expanded,
    completedEdgeIds: [],
    metadata: { nodesExpanded: expanded.length },
  });

  return steps;
}
