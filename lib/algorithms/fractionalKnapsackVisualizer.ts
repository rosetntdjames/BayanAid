// lib/algorithms/fractionalKnapsackVisualizer.ts — Visualizer for fractional knapsack.
// Produces step snapshots for playback. Never called in production logic paths.
//
// Each step carries a running allocation table showing how much each truck has loaded
// so the UI can render an accurate bar chart of truck utilization at every moment.

import type { KnapsackInput, VisualizerStep } from '@/types';

export function buildKnapsackVisualizerSteps(input: KnapsackInput): VisualizerStep[] {
  const steps: VisualizerStep[] = [];

  // Build all supply bundles and compute value/weight ratio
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
    .sort((a, b) => b.ratio - a.ratio); // Descending ratio — highest value/weight first

  // Track truck loads: truckId -> kg loaded
  const truckLoads: Record<string, number> = {};
  for (const t of input.trucks) truckLoads[t.id] = 0;

  const getAllocTable = () =>
    input.trucks.map((t) => ({
      truckId: t.id,
      loadedKg: truckLoads[t.id],
      capacityKg: t.capacityKg,
      utilizationPct: parseFloat(((truckLoads[t.id] / t.capacityKg) * 100).toFixed(1)),
    }));

  // STEP 0: Sorting step — explain the ratio concept
  steps.push({
    type: 'init',
    label: `Ranked ${bundles.length} supply bundle${bundles.length !== 1 ? 's' : ''} by urgency ÷ distance ratio. This is the "value per unit weight" for relief logistics: a barangay with urgency 90 that is 5 km away scores 18.0, beating a barangay with urgency 60 that is 10 km away (score 6.0). Highest ratio loads first.`,
    highlightNodeIds: [],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: {
      bundleCount: bundles.length,
      truckCount: input.trucks.length,
      rankedBundles: bundles.map((b) => ({
        barangayName: b.barangayName,
        supplyType: b.supplyType,
        ratio: parseFloat(b.ratio.toFixed(2)),
        urgencyScore: b.urgencyScore,
        distanceCost: b.distanceCost,
        weightKg: b.weightKg,
      })),
      allocationTable: getAllocTable(),
    },
  });

  let truckIndex = 0;
  let bundlesLoaded = 0;
  let bundlesSkipped = 0;

  for (let i = 0; i < bundles.length; i++) {
    const bundle = bundles[i];
    const truck = input.trucks[truckIndex];
    const remainingCapacity = truck.capacityKg - truckLoads[truck.id];
    const fraction = Math.min(1, remainingCapacity / bundle.weightKg);
    const kgLoaded = fraction * bundle.weightKg;

    truckLoads[truck.id] += kgLoaded;
    if (fraction > 0) bundlesLoaded++;
    else bundlesSkipped++;

    steps.push({
      type: 'evaluate',
      label: fraction >= 1
        ? `[Bundle ${i + 1}/${bundles.length}] FULL LOAD — ${bundle.barangayName}'s ${bundle.supplyType.toUpperCase()} (ratio ${bundle.ratio.toFixed(2)}, ${bundle.weightKg} kg). Truck ${truckIndex + 1} has ${remainingCapacity.toFixed(0)} kg free — fits completely. Truck now ${((truckLoads[truck.id] / truck.capacityKg) * 100).toFixed(0)}% full.`
        : fraction > 0
        ? `[Bundle ${i + 1}/${bundles.length}] PARTIAL LOAD — ${bundle.barangayName}'s ${bundle.supplyType.toUpperCase()} (ratio ${bundle.ratio.toFixed(2)}). Truck ${truckIndex + 1} only has ${remainingCapacity.toFixed(0)} kg free — taking ${(fraction * 100).toFixed(0)}% of this bundle (${kgLoaded.toFixed(0)} kg). This is the "fractional" property.`
        : `[Bundle ${i + 1}/${bundles.length}] SKIPPED — ${bundle.barangayName}'s ${bundle.supplyType.toUpperCase()} (ratio ${bundle.ratio.toFixed(2)}). Truck ${truckIndex + 1} is full (${(truckLoads[truck.id] / truck.capacityKg * 100).toFixed(0)}%). Moving to next truck.`,
      highlightNodeIds: [bundle.barangayId],
      highlightEdgeIds: [],
      activeEdgeIds: [],
      completedEdgeIds: [],
      metadata: {
        bundle: {
          barangayName: bundle.barangayName,
          supplyType: bundle.supplyType,
          ratio: parseFloat(bundle.ratio.toFixed(2)),
          urgencyScore: bundle.urgencyScore,
          distanceCost: bundle.distanceCost,
          weightKg: bundle.weightKg,
        },
        truckIndex,
        fraction: parseFloat(fraction.toFixed(2)),
        kgLoaded: parseFloat(kgLoaded.toFixed(1)),
        remainingCapacity: parseFloat(remainingCapacity.toFixed(1)),
        allocationTable: getAllocTable(),
        rankedBundles: bundles.map((b, idx) => ({
          barangayName: b.barangayName,
          supplyType: b.supplyType,
          ratio: parseFloat(b.ratio.toFixed(2)),
          urgencyScore: b.urgencyScore,
          distanceCost: b.distanceCost,
          weightKg: b.weightKg,
          done: idx <= i,
          active: idx === i,
        })),
      },
    });

    // Advance to next truck if current is full
    if (truckLoads[truck.id] >= truck.capacityKg) {
      truckIndex = Math.min(truckIndex + 1, input.trucks.length - 1);
    }
  }

  const totalLoaded = Object.values(truckLoads).reduce((a, b) => a + b, 0);
  const totalCapacity = input.trucks.reduce((a, t) => a + t.capacityKg, 0);

  steps.push({
    type: 'complete',
    label: `Allocation complete. ${totalLoaded.toFixed(0)} kg of ${totalCapacity} kg fleet capacity used (${((totalLoaded / totalCapacity) * 100).toFixed(0)}%). ${input.trucks.length} truck${input.trucks.length !== 1 ? 's' : ''} loaded in urgency-priority order. Highest-urgency barangays received full allocations; lower-priority ones received partial or no allocation.`,
    highlightNodeIds: [],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: {
      totalLoaded: parseFloat(totalLoaded.toFixed(1)),
      totalCapacity,
      overallUtilization: parseFloat(((totalLoaded / totalCapacity) * 100).toFixed(1)),
      allocationTable: getAllocTable(),
      rankedBundles: bundles.map((b) => ({
        barangayName: b.barangayName,
        supplyType: b.supplyType,
        ratio: parseFloat(b.ratio.toFixed(2)),
        urgencyScore: b.urgencyScore,
        distanceCost: b.distanceCost,
        weightKg: b.weightKg,
        done: true,
        active: false,
      })),
    },
  });

  return steps;
}
