// lib/algorithms/taskScheduler.ts — Earliest Deadline First (EDF) task scheduler.
// Pure function: no side effects, no store access, no async.
//
// Solves: "In what order do we dispatch trucks to maximize on-time deliveries?"
// Uses EDF with priority as tiebreaker.

import type { SchedulerInput, SchedulerResult } from '@/types';

export function runTaskScheduler(input: SchedulerInput): SchedulerResult {
  const { deployments, availableTrucks } = input;

  // Sort by deadline ascending; break ties by priority descending
  const sorted = [...deployments].sort((a, b) => {
    if (a.deadline !== b.deadline) return a.deadline - b.deadline;
    return b.priority - a.priority;
  });

  // Each slot tracks when a given truck becomes available (Unix seconds)
  const truckAvailableAt: number[] = Array.from(
    { length: availableTrucks },
    () => Math.floor(Date.now() / 1000),
  );

  const schedule: SchedulerResult['schedule'] = [];
  const lateDeployments: string[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const dep = sorted[i];

    // Assign to the truck that will be free soonest
    let earliestTruck = 0;
    for (let ti = 1; ti < truckAvailableAt.length; ti++) {
      if (truckAvailableAt[ti] < truckAvailableAt[earliestTruck]) {
        earliestTruck = ti;
      }
    }

    const startTime = truckAvailableAt[earliestTruck];
    const endTime = startTime + dep.estimatedDurationMin * 60;

    truckAvailableAt[earliestTruck] = endTime;

    const onTime = endTime <= dep.deadline;
    if (!onTime) lateDeployments.push(dep.id);

    schedule.push({
      slot: i + 1,
      deploymentId: dep.id,
      startTime,
      endTime,
      onTime,
      truckId: `truck-${earliestTruck + 1}`,
    });
  }

  const onTimeCount = schedule.filter((s) => s.onTime).length;

  const explanation =
    lateDeployments.length === 0
      ? `All ${schedule.length} deployments will arrive on time using ${availableTrucks} truck${availableTrucks !== 1 ? 's' : ''}.`
      : `${onTimeCount} of ${schedule.length} deployments on time. ` +
        `${lateDeployments.length} will be late: ${lateDeployments.join(', ')}.`;

  return { schedule, lateDeployments, explanation };
}
