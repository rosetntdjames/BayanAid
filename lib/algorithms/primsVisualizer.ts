// lib/algorithms/primsVisualizer.ts — Step-by-step visualizer for Prim's MST.
// Produces an array of VisualizerStep snapshots for playback in AlgorithmVisualizer.
// This function is NEVER called in production logic paths.
//
// Each step carries a full priority-queue snapshot so the UI can render the actual
// heap state (edge name, weight, road type) at every point in the algorithm.

import type { PrimsInput, VisualizerStep } from '@/types';

interface HeapEntry {
  weight: number;
  fromId: string;
  toId: string;
  edgeId: string;
  edgeName: string;
  roadClass: 'national' | 'provincial' | 'barangay';
  roadStatus: 'passable' | 'damaged';
  baseWeight: number;
  modifier: number;
}

export function buildPrimsVisualizerSteps(input: PrimsInput): VisualizerStep[] {
  const { nodes, edges, rootId } = input;
  const steps: VisualizerStep[] = [];
  const nodeIds = new Set(nodes.map((n) => n.id));
  const nodeNames = new Map(nodes.map((n) => [n.id, n.name]));
  const rootName = nodeNames.get(rootId) ?? rootId;

  // Build adjacency list, excluding impassable roads
  const adj = new Map<string, HeapEntry[]>();
  for (const id of nodeIds) adj.set(id, []);

  for (const edge of edges) {
    if (edge.status === 'flooded' || edge.status === 'blocked') continue;
    const baseWeight =
      edge.classification === 'national' ? 1.0
      : edge.classification === 'provincial' ? 1.5
      : 2.0;
    const modifier = edge.status === 'damaged' ? 2.5 : 1.0;
    const weight = baseWeight * modifier * edge.distanceKm;
    const from = edge.sourceId;
    const to = edge.targetId;
    const name = `${nodeNames.get(from) ?? from} → ${nodeNames.get(to) ?? to}`;
    const entry: HeapEntry = {
      weight,
      fromId: from,
      toId: to,
      edgeId: edge.id,
      edgeName: name,
      roadClass: edge.classification,
      roadStatus: edge.status as 'passable' | 'damaged',
      baseWeight,
      modifier,
    };
    adj.get(from)?.push(entry);
    adj.get(to)?.push({ ...entry, fromId: to, toId: from, edgeName: `${nodeNames.get(to) ?? to} → ${nodeNames.get(from) ?? from}` });
  }

  // STEP 0: Initialization
  const initQueue = [...(adj.get(rootId) ?? [])].filter((e) => nodeIds.has(e.toId));
  initQueue.sort((a, b) => a.weight - b.weight);

  steps.push({
    type: 'init',
    label: `Starting Prim's MST at ${rootName} (operations center). The priority queue is seeded with all ${initQueue.length} road${initQueue.length !== 1 ? 's' : ''} leaving ${rootName}. We will always pick the cheapest road that reaches a new, unvisited barangay.`,
    highlightNodeIds: [rootId],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: {
      root: rootId,
      queueSnapshot: initQueue.map((e) => ({
        edgeName: e.edgeName,
        edgeId: e.edgeId,
        weight: e.weight,
        baseWeight: e.baseWeight,
        modifier: e.modifier,
        roadClass: e.roadClass,
        roadStatus: e.roadStatus,
        toId: e.toId,
        toName: nodeNames.get(e.toId) ?? e.toId,
      })),
      visitedCount: 1,
      totalNodes: nodes.length,
    },
  });

  const visited = new Set<string>([rootId]);
  const heap: HeapEntry[] = [...initQueue];
  const completedEdgeIds: string[] = [];

  while (heap.length > 0) {
    const frontierIds = heap.map((e) => e.edgeId);

    // Snapshot the current heap for the UI to render a real priority queue table
    const queueSnapshot = heap.map((e) => ({
      edgeName: e.edgeName,
      edgeId: e.edgeId,
      weight: e.weight,
      baseWeight: e.baseWeight,
      modifier: e.modifier,
      roadClass: e.roadClass,
      roadStatus: e.roadStatus,
      toId: e.toId,
      toName: nodeNames.get(e.toId) ?? e.toId,
      willSkip: visited.has(e.toId),
    }));

    const cheapest = heap[0];
    const cheapestToName = nodeNames.get(cheapest.toId) ?? cheapest.toId;

    steps.push({
      type: 'candidate',
      label: `Priority queue has ${heap.length} road${heap.length > 1 ? 's' : ''}. Cheapest crossing edge: ${cheapest.edgeName} — cost ${cheapest.weight.toFixed(2)} (${cheapest.roadClass} road × ${cheapest.modifier}× damage modifier). Extracting minimum…`,
      highlightNodeIds: [...visited],
      highlightEdgeIds: frontierIds,
      activeEdgeIds: [],
      completedEdgeIds: [...completedEdgeIds],
      metadata: {
        heapSize: heap.length,
        cheapest: {
          edgeName: cheapest.edgeName,
          weight: cheapest.weight,
          baseWeight: cheapest.baseWeight,
          modifier: cheapest.modifier,
          roadClass: cheapest.roadClass,
        },
        queueSnapshot,
        visitedCount: visited.size,
        totalNodes: nodes.length,
      },
    });

    const entry = heap.shift()!;

    if (visited.has(entry.toId)) {
      steps.push({
        type: 'skip',
        label: `Skipping road to ${nodeNames.get(entry.toId) ?? entry.toId} — already in the MST tree. Adding it would create a cycle, violating the spanning tree property. Discarding.`,
        highlightNodeIds: [entry.toId],
        highlightEdgeIds: [entry.edgeId],
        activeEdgeIds: [],
        completedEdgeIds: [...completedEdgeIds],
        metadata: {
          skipped: entry.edgeName,
          reason: 'cycle',
          queueSnapshot: heap.map((e) => ({
            edgeName: e.edgeName,
            edgeId: e.edgeId,
            weight: e.weight,
            baseWeight: e.baseWeight,
            modifier: e.modifier,
            roadClass: e.roadClass,
            roadStatus: e.roadStatus,
            toId: e.toId,
            toName: nodeNames.get(e.toId) ?? e.toId,
            willSkip: visited.has(e.toId),
          })),
          visitedCount: visited.size,
          totalNodes: nodes.length,
        },
      });
      continue;
    }

    visited.add(entry.toId);
    completedEdgeIds.push(entry.edgeId);

    // Add new neighbors to heap
    for (const neighbor of adj.get(entry.toId) ?? []) {
      if (!visited.has(neighbor.toId) && nodeIds.has(neighbor.toId)) {
        heap.push(neighbor);
        heap.sort((a, b) => a.weight - b.weight);
      }
    }

    steps.push({
      type: 'accept',
      label: `Accepted: road to ${nodeNames.get(entry.toId) ?? entry.toId} (cost ${entry.weight.toFixed(2)}). Added ${heap.filter(e => !visited.has(e.toId)).length} new candidate road${heap.filter(e => !visited.has(e.toId)).length !== 1 ? 's' : ''} to the queue. ${visited.size} of ${nodes.length} barangays now in the network.`,
      highlightNodeIds: [entry.fromId, entry.toId],
      highlightEdgeIds: [],
      activeEdgeIds: [entry.edgeId],
      completedEdgeIds: [...completedEdgeIds],
      metadata: {
        accepted: {
          edgeName: entry.edgeName,
          weight: entry.weight,
          baseWeight: entry.baseWeight,
          modifier: entry.modifier,
          roadClass: entry.roadClass,
        },
        connectedCount: visited.size,
        queueSnapshot: heap.map((e) => ({
          edgeName: e.edgeName,
          edgeId: e.edgeId,
          weight: e.weight,
          baseWeight: e.baseWeight,
          modifier: e.modifier,
          roadClass: e.roadClass,
          roadStatus: e.roadStatus,
          toId: e.toId,
          toName: nodeNames.get(e.toId) ?? e.toId,
          willSkip: visited.has(e.toId),
        })),
        visitedCount: visited.size,
        totalNodes: nodes.length,
      },
    });
  }

  const unreachable = [...nodeIds].filter((id) => !visited.has(id));
  const unreachableNames = unreachable.map((id) => nodeNames.get(id) ?? id);

  steps.push({
    type: 'complete',
    label:
      unreachable.length === 0
        ? `MST complete. All ${nodes.length} barangays are connected via ${completedEdgeIds.length} road${completedEdgeIds.length !== 1 ? 's' : ''}. This is the minimum set of roads needed — any road not in this network can be closed without isolating a barangay.`
        : `MST complete. ${visited.size} of ${nodes.length} barangays connected via ${completedEdgeIds.length} roads. ${unreachableNames.join(', ')} ${unreachable.length === 1 ? 'is' : 'are'} cut off — all access roads are flooded or blocked.`,
    highlightNodeIds: unreachable,
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [...completedEdgeIds],
    metadata: {
      unreachable,
      unreachableNames,
      reachable: visited.size,
      total: nodes.length,
      mstEdgeCount: completedEdgeIds.length,
      queueSnapshot: [],
      visitedCount: visited.size,
      totalNodes: nodes.length,
    },
  });

  return steps;
}
