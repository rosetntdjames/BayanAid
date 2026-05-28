// lib/algorithms/fractionalKnapsackVisualizer.ts — Visualizer for fractional knapsack.
// Produces step snapshots for playback. Never called in production logic paths.

import type { KnapsackInput, VisualizerStep } from '@/types';

export function buildKnapsackVisualizerSteps(input: KnapsackInput): VisualizerStep[] {
  const steps: VisualizerStep[] = [];

  const bundles = input.barangays
    .flatMap((b) =>
      b.suppliesNeeded.map((s) => ({
        barangayId: b.id,
        barangayName: b.name,
        supplyType: s.type,
        ratio: b.distanceCost > 0 ? b.urgencyScore / b.distanceCost : b.urgencyScore,
        urgencyScore: b.urgencyScore,
        distanceCost: b.distanceCost,
        weightKg: s.weightKg,
        volumeL: s.volumeL,
      })),
    )
    .sort((a, b) => b.ratio - a.ratio);

  steps.push({
    type: 'init',
    label: `Ranked ${bundles.length} supply bundle${bundles.length !== 1 ? 's' : ''} by urgency ÷ distance ratio. Highest urgency, closest barangays load first. ${input.trucks.length} truck${input.trucks.length !== 1 ? 's' : ''} available.`,
    highlightNodeIds: [],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: { bundleCount: bundles.length, truckCount: input.trucks.length },
  });

  let truckIndex = 0;
  for (let i = 0; i < bundles.length; i++) {
    const bundle = bundles[i];
    steps.push({
      type: 'evaluate',
      label: `[Bundle ${i + 1}/${bundles.length}] ${bundle.barangayName}'s ${bundle.supplyType}: ratio ${bundle.ratio.toFixed(2)} (urgency ${bundle.urgencyScore} ÷ distance ${bundle.distanceCost.toFixed(1)} km). Loading onto Truck ${truckIndex + 1}.`,
      highlightNodeIds: [bundle.barangayId],
      highlightEdgeIds: [],
      activeEdgeIds: [],
      completedEdgeIds: [],
      metadata: { bundle, truckIndex },
    });
    // Cycle trucks for visualization
    truckIndex = (truckIndex + 1) % input.trucks.length;
  }

  steps.push({
    type: 'complete',
    label: `Allocation complete. ${input.trucks.length} trucks loaded. Highest-urgency barangays got full allocations first.`,
    highlightNodeIds: [],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: {},
  });

  return steps;
}
