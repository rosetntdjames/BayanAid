// lib/graph/roadGraph.ts — Build adjacency list from road edges with damage weights.
// Flooded and blocked roads are excluded from the graph entirely.

import type { RoadEdge, RoadGraph, RoadStatus } from '@/types';

const CLASSIFICATION_WEIGHTS: Record<string, number> = {
  national:   1.0,
  provincial: 1.5,
  barangay:   2.0,
};

const DAMAGE_MODIFIERS: Record<RoadStatus, number | null> = {
  passable: 1.0,
  damaged:  2.5,
  flooded:  null, // excluded — impassable
  blocked:  null, // excluded — impassable
};

/**
 * Build an undirected weighted adjacency list from road edges.
 * Edge weight = base_classification * damage_modifier * distance_km
 * Flooded and blocked roads are excluded from the graph.
 */
export function buildRoadGraph(edges: RoadEdge[]): RoadGraph {
  const graph: RoadGraph = new Map();

  for (const edge of edges) {
    const modifier = DAMAGE_MODIFIERS[edge.status];
    if (modifier === null) continue; // skip impassable roads

    const base = CLASSIFICATION_WEIGHTS[edge.classification] ?? 2.0;
    const weight = base * modifier * edge.distanceKm;

    if (!graph.has(edge.sourceId)) graph.set(edge.sourceId, []);
    if (!graph.has(edge.targetId)) graph.set(edge.targetId, []);

    graph.get(edge.sourceId)!.push({
      neighborId: edge.targetId,
      edgeId: edge.id,
      weight,
    });
    graph.get(edge.targetId)!.push({
      neighborId: edge.sourceId,
      edgeId: edge.id,
      weight,
    });
  }

  return graph;
}

/** Compute edge weight for a single road edge (null if impassable). */
export function getEdgeWeight(edge: RoadEdge): number | null {
  const modifier = DAMAGE_MODIFIERS[edge.status];
  if (modifier === null) return null;
  const base = CLASSIFICATION_WEIGHTS[edge.classification] ?? 2.0;
  return base * modifier * edge.distanceKm;
}
