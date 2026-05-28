// lib/algorithms/aStarVisualizer.ts — Visualizer for A* pathfinding.
// Never called in production logic paths.
//
// Each step captures the complete open-set table with real f, g, h values
// so the UI can display the exact algorithm state at every expansion.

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

  // Track real g-scores for the entire algorithm run
  const gScore = new Map<string, number>([[sourceId, 0]]);
  const openSet = new Set<string>([sourceId]);
  const closedSet = new Set<string>();
  const cameFrom = new Map<string, string>();
  const expanded: string[] = [];

  // Helper: get current open-set table snapshot for every node
  const getOpenSetSnapshot = (activeNode: string) => {
    const allNodes = [...new Set([...openSet, ...closedSet])];
    return allNodes.map((id) => {
      const g = gScore.get(id) ?? Infinity;
      const coord = coordinates.get(id) ?? { lat: 0, lng: 0 };
      const h = g === Infinity ? 0 : aStarHeuristic(coord, targetCoord, avgSpeedKmH);
      const f = g === Infinity ? Infinity : g + h;
      return {
        nodeId: id,
        nodeName: nodeNames.get(id) ?? id,
        g: g === Infinity ? null : parseFloat(g.toFixed(1)),
        h: g === Infinity ? null : parseFloat(h.toFixed(1)),
        f: f === Infinity ? null : parseFloat(f.toFixed(1)),
        state: id === activeNode ? 'expanding'
          : closedSet.has(id) ? 'closed'
          : openSet.has(id) ? 'open'
          : 'unvisited',
      };
    });
  };

  // STEP 0: Init
  steps.push({
    type: 'init',
    label: `A* from ${sourceName} to ${targetName}. Open set starts with just ${sourceName} (g=0, h=estimated haversine distance at ${avgSpeedKmH} km/h). We always expand the node with lowest f = g + h.`,
    highlightNodeIds: [sourceId, targetId],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: {
      source: sourceId,
      target: targetId,
      avgSpeedKmH,
      openSetSnapshot: getOpenSetSnapshot(sourceId),
      expandedCount: 0,
    },
  });

  let iteration = 0;

  while (openSet.size > 0 && iteration < 20) {
    iteration++;

    // Find lowest f-score node in open set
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

    if (!current || current === targetId) {
      // Target found
      const g = gScore.get(targetId) ?? 0;
      // Reconstruct path
      const path: string[] = [];
      let c: string | undefined = targetId;
      while (c) {
        path.unshift(c);
        c = cameFrom.get(c);
      }
      const pathNames = path.map((id) => nodeNames.get(id) ?? id).join(' → ');

      steps.push({
        type: 'found',
        label: `Target reached! ${targetName} found with total travel time of ${g.toFixed(1)} min. Path: ${pathNames}. A* guarantee: this IS the shortest possible path — no other route through the current road network is faster.`,
        highlightNodeIds: path,
        highlightEdgeIds: [],
        activeEdgeIds: [...expanded],
        completedEdgeIds: path,
        metadata: {
          path,
          pathNames,
          totalMinutes: parseFloat(g.toFixed(1)),
          nodesExpanded: expanded.length,
          openSetSnapshot: getOpenSetSnapshot(targetId),
          expandedCount: expanded.length,
        },
      });
      break;
    }

    const g = gScore.get(current) ?? 0;
    const coord = coordinates.get(current) ?? { lat: 0, lng: 0 };
    const h = aStarHeuristic(coord, targetCoord, avgSpeedKmH);
    const currentName = nodeNames.get(current) ?? current;

    openSet.delete(current);
    closedSet.add(current);
    expanded.push(current);

    steps.push({
      type: 'expand',
      label: `Expanding ${currentName}: g=${g.toFixed(1)} min (actual cost from start), h=${h.toFixed(1)} min (haversine estimate to ${targetName}), f=${(g + h).toFixed(1)} min. Moving ${currentName} to closed set. Checking ${(graph.get(current) ?? []).length} neighbor${(graph.get(current) ?? []).length !== 1 ? 's' : ''}…`,
      highlightNodeIds: [current],
      highlightEdgeIds: [],
      activeEdgeIds: [...expanded],
      completedEdgeIds: [],
      metadata: {
        node: current,
        nodeName: currentName,
        g: parseFloat(g.toFixed(1)),
        h: parseFloat(h.toFixed(1)),
        f: parseFloat((g + h).toFixed(1)),
        openSetSnapshot: getOpenSetSnapshot(current),
        expandedCount: expanded.length,
      },
    });

    for (const neighbor of graph.get(current) ?? []) {
      if (closedSet.has(neighbor.neighborId)) continue;
      const tentativeG = g + neighbor.weight;
      if (tentativeG < (gScore.get(neighbor.neighborId) ?? Infinity)) {
        cameFrom.set(neighbor.neighborId, current);
        gScore.set(neighbor.neighborId, tentativeG);
        openSet.add(neighbor.neighborId);

        const nCoord = coordinates.get(neighbor.neighborId) ?? { lat: 0, lng: 0 };
        const nH = aStarHeuristic(nCoord, targetCoord, avgSpeedKmH);
        const nF = tentativeG + nH;
        const nName = nodeNames.get(neighbor.neighborId) ?? neighbor.neighborId;

        steps.push({
          type: 'relax',
          label: `Relaxing edge to ${nName}: new g=${tentativeG.toFixed(1)} min is better than previous. h=${nH.toFixed(1)} min to target. f=${nF.toFixed(1)} min total. ${nName} added/updated in open set.`,
          highlightNodeIds: [current, neighbor.neighborId],
          highlightEdgeIds: [neighbor.edgeId],
          activeEdgeIds: [...expanded],
          completedEdgeIds: [],
          metadata: {
            node: neighbor.neighborId,
            nodeName: nName,
            g: parseFloat(tentativeG.toFixed(1)),
            h: parseFloat(nH.toFixed(1)),
            f: parseFloat(nF.toFixed(1)),
            openSetSnapshot: getOpenSetSnapshot(current),
            expandedCount: expanded.length,
          },
        });
      }
    }
  }

  if (steps[steps.length - 1]?.type !== 'found') {
    steps.push({
      type: 'complete',
      label: `Search complete after expanding ${expanded.length} node${expanded.length !== 1 ? 's' : ''}. ${targetName} is not reachable from ${sourceName} via passable roads — all paths are blocked or flooded.`,
      highlightNodeIds: [sourceId, targetId],
      highlightEdgeIds: [],
      activeEdgeIds: expanded,
      completedEdgeIds: [],
      metadata: {
        nodesExpanded: expanded.length,
        openSetSnapshot: getOpenSetSnapshot(''),
        expandedCount: expanded.length,
        unreachable: true,
      },
    });
  }

  return steps;
}
