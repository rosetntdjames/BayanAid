// lib/algorithms/primsVisualizer.ts — Step-by-step visualizer for Prim's MST.
// Produces an array of VisualizerStep snapshots for playback in AlgorithmVisualizer.
// This function is NEVER called in production logic paths.

import type { PrimsInput, VisualizerStep } from '@/types';

interface HeapEntry {
  weight: number;
  fromId: string;
  toId: string;
  edgeId: string;
  edgeName: string;
}

export function buildPrimsVisualizerSteps(input: PrimsInput): VisualizerStep[] {
  const { nodes, edges, rootId } = input;
  const steps: VisualizerStep[] = [];
  const nodeIds = new Set(nodes.map((n) => n.id));
  const nodeNames = new Map(nodes.map((n) => [n.id, n.name]));
  const rootName = nodeNames.get(rootId) ?? rootId;

  // Build adjacency list
  const adj = new Map<string, HeapEntry[]>();
  for (const id of nodeIds) adj.set(id, []);

  for (const edge of edges) {
    if (edge.status === 'flooded' || edge.status === 'blocked') continue;
    const base =
      edge.classification === 'national' ? 1.0 : edge.classification === 'provincial' ? 1.5 : 2.0;
    const modifier = edge.status === 'damaged' ? 2.5 : 1.0;
    const weight = base * modifier * edge.distanceKm;
    const from = edge.sourceId;
    const to = edge.targetId;
    const name = `${nodeNames.get(from) ?? from} → ${nodeNames.get(to) ?? to}`;
    adj.get(from)?.push({ weight, fromId: from, toId: to, edgeId: edge.id, edgeName: name });
    adj.get(to)?.push({ weight, fromId: to, toId: from, edgeId: edge.id, edgeName: name });
  }

  // Init step
  steps.push({
    type: 'init',
    label: `Starting from ${rootName}. All other barangays are unvisited.`,
    highlightNodeIds: [rootId],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: { root: rootId },
  });

  const visited = new Set<string>([rootId]);
  const heap: HeapEntry[] = [...(adj.get(rootId) ?? [])].filter((e) => nodeIds.has(e.toId));
  heap.sort((a, b) => a.weight - b.weight);
  const completedEdgeIds: string[] = [];

  while (heap.length > 0) {
    const frontierIds = heap.map((e) => e.edgeId);

    steps.push({
      type: 'candidate',
      label: `Evaluating ${heap.length} candidate road${heap.length > 1 ? 's' : ''} from the current frontier. Cheapest is: ${heap[0].edgeName} (cost ${heap[0].weight.toFixed(1)}).`,
      highlightNodeIds: [...visited],
      highlightEdgeIds: frontierIds,
      activeEdgeIds: [],
      completedEdgeIds: [...completedEdgeIds],
      metadata: { heapSize: heap.length, cheapest: heap[0] },
    });

    const entry = heap.shift()!;

    if (visited.has(entry.toId)) {
      steps.push({
        type: 'skip',
        label: `Skipping road to ${nodeNames.get(entry.toId) ?? entry.toId} — already in the network (adding it would create a cycle).`,
        highlightNodeIds: [entry.toId],
        highlightEdgeIds: [entry.edgeId],
        activeEdgeIds: [],
        completedEdgeIds: [...completedEdgeIds],
        metadata: { skipped: entry },
      });
      continue;
    }

    visited.add(entry.toId);
    completedEdgeIds.push(entry.edgeId);

    steps.push({
      type: 'accept',
      label: `Adding road to ${nodeNames.get(entry.toId) ?? entry.toId} (cost: ${entry.weight.toFixed(1)}) to the minimum network. ${visited.size} of ${nodes.length} barangays now connected.`,
      highlightNodeIds: [entry.fromId, entry.toId],
      highlightEdgeIds: [],
      activeEdgeIds: [entry.edgeId],
      completedEdgeIds: [...completedEdgeIds],
      metadata: { accepted: entry, connectedCount: visited.size },
    });

    for (const neighbor of adj.get(entry.toId) ?? []) {
      if (!visited.has(neighbor.toId) && nodeIds.has(neighbor.toId)) {
        heap.push(neighbor);
        heap.sort((a, b) => a.weight - b.weight);
      }
    }
  }

  const unreachable = [...nodeIds].filter((id) => !visited.has(id));
  steps.push({
    type: 'complete',
    label:
      unreachable.length === 0
        ? `Done! All ${nodes.length} barangays connected with the minimum road network.`
        : `Done! ${visited.size} of ${nodes.length} barangays connected. ${unreachable.length} barangay${unreachable.length > 1 ? 's are' : ' is'} unreachable due to blocked roads.`,
    highlightNodeIds: unreachable,
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [...completedEdgeIds],
    metadata: { unreachable, reachable: visited.size, total: nodes.length },
  });

  return steps;
}
