// lib/algorithms/prims.ts — Prim's Minimum Spanning Tree algorithm.
// Pure function: no side effects, no store access, no async.
//
// Solves: "What is the minimum set of passable roads that connects every
// reachable barangay?" — tells coordinators which roads are load-bearing
// for the relief network and must be cleared/maintained first.

import type { PrimsInput, PrimsResult, RoadEdge } from '@/types';

interface HeapEntry {
  weight: number;
  fromId: string;
  toId: string;
  edge: RoadEdge;
}

function heapPush(heap: HeapEntry[], entry: HeapEntry): void {
  heap.push(entry);
  // Simple insertion sort upward — fine for small graphs (< 500 nodes)
  let i = heap.length - 1;
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (heap[parent].weight <= heap[i].weight) break;
    [heap[parent], heap[i]] = [heap[i], heap[parent]];
    i = parent;
  }
}

function heapPop(heap: HeapEntry[]): HeapEntry | undefined {
  if (heap.length === 0) return undefined;
  const top = heap[0];
  const last = heap.pop()!;
  if (heap.length > 0) {
    heap[0] = last;
    let i = 0;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < heap.length && heap[l].weight < heap[smallest].weight) smallest = l;
      if (r < heap.length && heap[r].weight < heap[smallest].weight) smallest = r;
      if (smallest === i) break;
      [heap[smallest], heap[i]] = [heap[i], heap[smallest]];
      i = smallest;
    }
  }
  return top;
}

export function runPrims(input: PrimsInput): PrimsResult {
  const { nodes, edges, rootId } = input;
  const nodeIds = new Set(nodes.map((n) => n.id));
  const edgeMap = new Map(edges.map((e) => [e.id, e]));

  // Build adjacency list — exclude flooded/blocked roads
  const adj = new Map<string, HeapEntry[]>();
  for (const id of nodeIds) adj.set(id, []);

  for (const edge of edges) {
    if (edge.status === 'flooded' || edge.status === 'blocked') continue;
    const base =
      edge.classification === 'national'
        ? 1.0
        : edge.classification === 'provincial'
          ? 1.5
          : 2.0;
    const modifier = edge.status === 'damaged' ? 2.5 : 1.0;
    const weight = base * modifier * edge.distanceKm;

    adj.get(edge.sourceId)?.push({
      weight,
      fromId: edge.sourceId,
      toId: edge.targetId,
      edge,
    });
    adj.get(edge.targetId)?.push({
      weight,
      fromId: edge.targetId,
      toId: edge.sourceId,
      edge,
    });
  }

  const visited = new Set<string>();
  const mstEdges: RoadEdge[] = [];
  let totalWeight = 0;
  const heap: HeapEntry[] = [];

  visited.add(rootId);
  for (const entry of adj.get(rootId) ?? []) {
    if (nodeIds.has(entry.toId)) heapPush(heap, entry);
  }

  while (heap.length > 0) {
    const entry = heapPop(heap)!;
    if (visited.has(entry.toId)) continue;

    visited.add(entry.toId);
    mstEdges.push(entry.edge);
    totalWeight += entry.weight;

    for (const neighbor of adj.get(entry.toId) ?? []) {
      if (!visited.has(neighbor.toId) && nodeIds.has(neighbor.toId)) {
        heapPush(heap, neighbor);
      }
    }
  }

  const unreachableNodes = nodes.filter((n) => !visited.has(n.id)).map((n) => n.id);
  const reachable = visited.size;
  const total = nodes.length;

  const explanation =
    unreachableNodes.length === 0
      ? `All ${total} barangays reachable via ${mstEdges.length} roads (network cost: ${totalWeight.toFixed(1)}).`
      : `${reachable} of ${total} barangays reachable via ${mstEdges.length} roads. ` +
        `${unreachableNodes.length} barangay${unreachableNodes.length > 1 ? 's are' : ' is'} cut off by blocked or flooded roads.`;

  return { mstEdges, totalWeight, unreachableNodes, explanation };
}
