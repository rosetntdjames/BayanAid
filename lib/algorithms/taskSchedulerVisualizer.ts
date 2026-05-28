// lib/algorithms/taskSchedulerVisualizer.ts — Visualizer for EDF scheduler.
// Never called in production logic paths.
//
// Each step shows the full schedule table so far, with on-time/late status
// computed using actual startTime + estimatedDurationMin vs. deadline.

import type { SchedulerInput, VisualizerStep } from '@/types';

export function buildSchedulerVisualizerSteps(input: SchedulerInput): VisualizerStep[] {
  const steps: VisualizerStep[] = [];

  // Sort by earliest deadline, break ties by priority desc
  const sorted = [...input.deployments].sort((a, b) =>
    a.deadline !== b.deadline ? a.deadline - b.deadline : b.priority - a.priority,
  );

  const now = Math.floor(Date.now() / 1000);

  // Format time helpers
  const formatTime = (ts: number) =>
    new Date(ts * 1000).toLocaleTimeString('en-PH', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

  const minutesUntil = (ts: number) => Math.round((ts - now) / 60);

  // Show all deployments sorted, before assignment
  const rankedList = sorted.map((dep, idx) => ({
    rank: idx + 1,
    deploymentId: dep.id,
    barangayId: dep.barangayId,
    deadlineFormatted: formatTime(dep.deadline),
    minutesUntilDeadline: minutesUntil(dep.deadline),
    priority: dep.priority,
    estimatedDurationMin: dep.estimatedDurationMin,
    onTime: null as boolean | null,
  }));

  steps.push({
    type: 'init',
    label: `EDF sorts ${sorted.length} deployment${sorted.length !== 1 ? 's' : ''} by earliest deadline first. Priority breaks ties. ${input.availableTrucks} truck slot${input.availableTrucks !== 1 ? 's' : ''} run in parallel. Closest deadline always gets a truck first — even if it is lower priority.`,
    highlightNodeIds: [],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: {
      total: sorted.length,
      trucks: input.availableTrucks,
      rankedList,
      scheduleBuilt: [],
    },
  });

  // Assign deployments to truck slots (parallel lanes)
  // truckSlotEnd[i] = the Unix timestamp when truck lane i will be free
  const truckSlotEnd: number[] = Array.from({ length: input.availableTrucks }, () => now);
  const scheduleBuilt: {
    slot: number;
    truckLane: number;
    deploymentId: string;
    barangayId: string;
    startTime: number;
    endTime: number;
    deadline: number;
    onTime: boolean;
    priority: number;
    deadlineFormatted: string;
    startFormatted: string;
    endFormatted: string;
    minutesUntilDeadline: number;
  }[] = [];
  let lateCount = 0;

  for (let i = 0; i < sorted.length; i++) {
    const dep = sorted[i];

    // Assign to the truck lane that becomes free earliest
    let bestLane = 0;
    for (let l = 1; l < input.availableTrucks; l++) {
      if (truckSlotEnd[l] < truckSlotEnd[bestLane]) bestLane = l;
    }

    const startTime = truckSlotEnd[bestLane];
    const endTime = startTime + dep.estimatedDurationMin * 60;
    const onTime = endTime <= dep.deadline;
    if (!onTime) lateCount++;

    truckSlotEnd[bestLane] = endTime;

    scheduleBuilt.push({
      slot: i + 1,
      truckLane: bestLane + 1,
      deploymentId: dep.id,
      barangayId: dep.barangayId,
      startTime,
      endTime,
      deadline: dep.deadline,
      onTime,
      priority: dep.priority,
      deadlineFormatted: formatTime(dep.deadline),
      startFormatted: formatTime(startTime),
      endFormatted: formatTime(endTime),
      minutesUntilDeadline: minutesUntil(dep.deadline),
    });

    steps.push({
      type: 'assign',
      label: onTime
        ? `[Slot ${i + 1}] Assigning ${dep.barangayId} to Truck Lane ${bestLane + 1}. Start: ${formatTime(startTime)} → Arrive: ${formatTime(endTime)}. Deadline: ${formatTime(dep.deadline)} (${minutesUntil(dep.deadline)} min away). ON TIME — arrival is ${minutesUntil(dep.deadline) - Math.round(dep.estimatedDurationMin)} min before deadline.`
        : `[Slot ${i + 1}] Assigning ${dep.barangayId} to Truck Lane ${bestLane + 1}. Start: ${formatTime(startTime)} → Arrive: ${formatTime(endTime)}. Deadline: ${formatTime(dep.deadline)} — LATE by ${Math.round((endTime - dep.deadline) / 60)} min. Consider requesting more trucks or re-prioritizing.`,
      highlightNodeIds: [dep.barangayId],
      highlightEdgeIds: [],
      activeEdgeIds: [],
      completedEdgeIds: [],
      metadata: {
        deployment: {
          id: dep.id,
          barangayId: dep.barangayId,
          deadline: dep.deadline,
          deadlineFormatted: formatTime(dep.deadline),
          minutesUntilDeadline: minutesUntil(dep.deadline),
          priority: dep.priority,
          estimatedDurationMin: dep.estimatedDurationMin,
        },
        assigned: {
          truckLane: bestLane + 1,
          startTime,
          endTime,
          startFormatted: formatTime(startTime),
          endFormatted: formatTime(endTime),
          onTime,
          lateByMin: onTime ? 0 : Math.round((endTime - dep.deadline) / 60),
        },
        scheduleBuilt: [...scheduleBuilt],
        rankedList: rankedList.map((r, idx) => ({
          ...r,
          onTime: idx < scheduleBuilt.length ? scheduleBuilt[idx].onTime : null,
        })),
        lateCount,
        onTimeCount: i + 1 - lateCount,
        slot: i + 1,
      },
    });
  }

  const onTimeCount = sorted.length - lateCount;

  steps.push({
    type: 'complete',
    label:
      lateCount === 0
        ? `Schedule complete. All ${sorted.length} deployment${sorted.length !== 1 ? 's' : ''} are ON TIME with ${input.availableTrucks} truck lane${input.availableTrucks !== 1 ? 's' : ''}. EDF is optimal — no other ordering can do better given these resources.`
        : `Schedule complete. ${onTimeCount} of ${sorted.length} deployments ON TIME. ${lateCount} will be LATE. EDF guarantees no other ordering can save more deadlines. To fix: request ${lateCount} more truck${lateCount !== 1 ? 's' : ''} or extend deadlines with barangay captains.`,
    highlightNodeIds: [],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: {
      totalDeployments: sorted.length,
      onTimeCount,
      lateCount,
      scheduleBuilt,
      rankedList: rankedList.map((r, idx) => ({
        ...r,
        onTime: scheduleBuilt[idx]?.onTime ?? null,
      })),
    },
  });

  return steps;
}
