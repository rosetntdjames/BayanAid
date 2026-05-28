// lib/algorithms/fractionalKnapsack.ts — Fractional Knapsack supply allocator.
// Pure function: no side effects, no store access, no async.
//
// Solves: "How do we split available supplies across trucks to maximize relief
// to the most urgent barangays first?" Computes urgency/distance ratio for each
// supply bundle, sorts descending, greedily fills each truck.

import type { KnapsackInput, KnapsackResult, TruckManifestItem } from '@/types';

interface RankedBundle {
  barangayId: string;
  barangayName: string;
  supplyType: string;
  ratio: number;
  weightKg: number;
  volumeL: number;
  units: number;
  urgencyScore: number;
}

export function runFractionalKnapsack(input: KnapsackInput): KnapsackResult {
  // Build and rank all supply bundles by value/weight ratio
  const bundles: RankedBundle[] = [];

  for (const b of input.barangays) {
    for (const supply of b.suppliesNeeded) {
      const ratio =
        b.distanceCost > 0 ? b.urgencyScore / b.distanceCost : b.urgencyScore;
      bundles.push({
        barangayId: b.id,
        barangayName: b.name,
        supplyType: supply.type,
        ratio,
        weightKg: supply.weightKg,
        volumeL: supply.volumeL,
        units: supply.units,
        urgencyScore: b.urgencyScore,
      });
    }
  }

  // Sort by ratio descending (highest urgency/distance first)
  bundles.sort((a, b) => b.ratio - a.ratio);

  const allocations: KnapsackResult['allocations'] = input.trucks.map(
    (truck) => ({ truckId: truck.id, manifest: [], utilizationPct: 0 }),
  );

  // Track remaining capacity per truck
  const remaining = input.trucks.map((t) => ({
    kg: t.capacityKg,
    vol: t.capacityVol,
  }));

  // Track fraction of each bundle still available
  const fractionLeft = bundles.map(() => 1.0);

  for (let ti = 0; ti < input.trucks.length; ti++) {
    let usedKg = 0;

    for (let bi = 0; bi < bundles.length; bi++) {
      if (fractionLeft[bi] <= 0.001) continue;

      const bundle = bundles[bi];
      const maxByKg = bundle.weightKg > 0 ? remaining[ti].kg / bundle.weightKg : 1;
      const maxByVol = bundle.volumeL > 0 ? remaining[ti].vol / bundle.volumeL : 1;
      const takeFraction = Math.min(fractionLeft[bi], maxByKg, maxByVol, 1.0);

      if (takeFraction <= 0.001) continue;

      const takenKg = takeFraction * bundle.weightKg;
      const takenVol = takeFraction * bundle.volumeL;

      remaining[ti].kg -= takenKg;
      remaining[ti].vol -= takenVol;
      fractionLeft[bi] -= takeFraction;
      usedKg += takenKg;

      const item: TruckManifestItem = {
        barangayId: bundle.barangayId,
        supplyType: bundle.supplyType as TruckManifestItem['supplyType'],
        fraction: takeFraction,
        weightKg: takenKg,
        explanation: `${Math.round(takeFraction * 100)}% of ${bundle.barangayName}'s ${bundle.supplyType} need (urgency: ${bundle.urgencyScore})`,
      };

      allocations[ti].manifest.push(item);
    }

    const truckCapacity = input.trucks[ti].capacityKg;
    allocations[ti].utilizationPct =
      truckCapacity > 0 ? (usedKg / truckCapacity) * 100 : 0;
  }

  // Identify unmet needs (fractionLeft > 1%)
  const unmetNeeds: KnapsackResult['unmetNeeds'] = [];
  for (let bi = 0; bi < bundles.length; bi++) {
    if (fractionLeft[bi] > 0.01) {
      unmetNeeds.push({
        barangayId: bundles[bi].barangayId,
        supplyType: bundles[bi].supplyType,
        deficitPct: fractionLeft[bi] * 100,
      });
    }
  }

  return { allocations, unmetNeeds };
}
