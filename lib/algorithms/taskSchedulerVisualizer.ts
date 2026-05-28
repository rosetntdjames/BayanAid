// lib/algorithms/taskSchedulerVisualizer.ts — Visualizer for EDF scheduler.
// Never called in production logic paths.

import type { SchedulerInput, VisualizerStep } from '@/types';

export function buildSchedulerVisualizerSteps(input: SchedulerInput): VisualizerStep[] {
  const steps: VisualizerStep[] = [];

  const sorted = [...input.deployments].sort((a, b) =>
    a.deadline !== b.deadline ? a.deadline - b.deadline : b.priority - a.priority,
  );

  steps.push({
    type: 'init',
    label: `${sorted.length} deployment${sorted.length !== 1 ? 's' : ''} sorted by earliest deadline first (EDF). Priority is the tiebreaker. ${input.availableTrucks} truck${input.availableTrucks !== 1 ? 's' : ''} running in parallel.`,
    highlightNodeIds: [],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: { total: sorted.length, trucks: input.availableTrucks },
  });

  const now = Math.floor(Date.now() / 1000);

  for (let i = 0; i < sorted.length; i++) {
    const dep = sorted[i];
    const deadlineTime = new Date(dep.deadline * 1000).toLocaleTimeString('en-PH', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const minutesUntilDeadline = Math.round((dep.deadline - now) / 60);

    steps.push({
      type: 'assign',
      label: `[Slot ${i + 1}] Deploying to ${dep.barangayId}. Deadline: ${deadlineTime} (${minutesUntilDeadline} min away). Priority: ${dep.priority}/5. Estimated: ${dep.estimatedDurationMin} min travel + unload.`,
      highlightNodeIds: [dep.barangayId],
      highlightEdgeIds: [],
      activeEdgeIds: [],
      completedEdgeIds: [],
      metadata: { deployment: dep, slot: i + 1, minutesUntilDeadline },
    });
  }

  steps.push({
    type: 'complete',
    label:
      'Schedule finalized. Review the Gantt chart: green bars are on-time deployments, red bars will be late. Use this to negotiate revised deadlines or request additional trucks.',
    highlightNodeIds: [],
    highlightEdgeIds: [],
    activeEdgeIds: [],
    completedEdgeIds: [],
    metadata: { totalDeployments: sorted.length },
  });

  return steps;
}
