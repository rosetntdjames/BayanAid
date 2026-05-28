import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  SafeAreaView,
} from 'react-native';
import { Canvas, Path, Rect, Line } from '@shopify/react-native-skia';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { UIText } from '@/components/ui/UIText';
import { MonoText } from '@/components/ui/MonoText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

// Playback Icons
import { PlayStep } from '@/components/icons/ui/PlayStep';
import { PausePlayback } from '@/components/icons/ui/PausePlayback';
import { StepBack } from '@/components/icons/ui/StepBack';
import { StepForward } from '@/components/icons/ui/StepForward';
import { CloseIcon } from '@/components/icons/ui/CloseIcon';

// Road Icons
import { RoadPassable } from '@/components/icons/road/RoadPassable';
import { RoadDamaged } from '@/components/icons/road/RoadDamaged';
import { RoadBlocked } from '@/components/icons/road/RoadBlocked';

// Supply Icons
import { SupplyFood } from '@/components/icons/supply/SupplyFood';
import { SupplyWater } from '@/components/icons/supply/SupplyWater';
import { SupplyMedical } from '@/components/icons/supply/SupplyMedical';
import { SupplyRescue } from '@/components/icons/supply/SupplyRescue';

// Truck Icons
import { TruckIdle } from '@/components/icons/truck/TruckIdle';
import { TruckLoaded } from '@/components/icons/truck/TruckLoaded';
import { TruckEnRoute } from '@/components/icons/truck/TruckEnRoute';

// Map Icons
import { BarangayNode } from '@/components/icons/map/BarangayNode';
import { MSTEdgeIndicator } from '@/components/icons/map/MSTEdgeIndicator';

import { useOperationStore } from '@/stores/useOperationStore';

interface VisualizerStep {
  type: string;
  label: string;
  highlightNodeIds: string[];
  highlightEdgeIds: string[];
  activeEdgeIds: string[];
  completedEdgeIds: string[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metadata: Record<string, any>;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  title: string;
  description: string;
  icon: React.ReactNode;
  steps: VisualizerStep[];
  onApply: () => void;
}

const SPEED_OPTIONS = [
  { label: '0.5×', ms: 4000 },
  { label: '1×', ms: 2000 },
  { label: '2×', ms: 1000 },
];

// ── Algorithm concept descriptions shown at the top of each panel ─────────────
const ALGO_CONCEPTS: Record<string, { title: string; how: string; why: string }> = {
  mst: {
    title: "Prim's Minimum Spanning Tree",
    how: 'Grows a tree one road at a time. At each step, picks the cheapest road from the visited set that reaches a new barangay. Uses a min-priority queue sorted by edge weight. Damaged roads get a 2.5× cost penalty. Blocked/flooded roads are excluded entirely.',
    why: 'Result: the fewest roads needed to keep all reachable barangays connected. Coordinators use this to decide which roads to clear/repair first.',
  },
  knapsack: {
    title: 'Fractional Knapsack (Greedy)',
    how: 'Computes a value/weight ratio (urgency ÷ distance) for each supply bundle. Sorts all bundles by ratio descending. Fills each truck greedily — takes as much of each bundle as fits. If a bundle is too large, takes the fraction that fits (hence "fractional").',
    why: 'Result: maximum relief value delivered per kg of fleet capacity. Higher-urgency, closer barangays load first.',
  },
  scheduler: {
    title: 'Earliest Deadline First (EDF)',
    how: 'Sorts all deployments by deadline ascending; breaks ties by priority descending. Assigns each deployment to the truck lane that becomes free earliest. Computes start + duration vs. deadline to flag late deliveries.',
    why: 'EDF is provably optimal: no other ordering can satisfy more deadlines with the same number of trucks. The Gantt chart shows exactly which deployments will be late and by how many minutes.',
  },
  route: {
    title: 'A* Pathfinding',
    how: 'Maintains an open set of nodes to explore. At each step, expands the node with lowest f = g + h, where g = actual cost from start (minutes), h = haversine estimate to target (admissible — never overestimates). Guarantees shortest path when h never overestimates.',
    why: 'Result: the fastest route right now, accounting for blocked/flooded roads. The heuristic makes it faster than Dijkstra by pruning unlikely directions.',
  },
};

export function AlgorithmVisualizer({
  visible,
  onClose,
  title,
  description,
  icon,
  steps,
  onApply,
}: Props) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(1); // default 1× = 2000ms
  const { barangays, roads, trucks } = useOperationStore();

  // Reset when visualizer opens/changes
  useEffect(() => {
    setCurrentStep(0);
    setIsPlaying(false);
  }, [visible, steps]);

  // Playback
  useEffect(() => {
    if (!isPlaying) return;
    if (currentStep >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const interval = setInterval(() => {
      setCurrentStep((s) => {
        const next = s + 1;
        if (next >= steps.length - 1) setIsPlaying(false);
        return next;
      });
    }, SPEED_OPTIONS[speedIndex].ms);
    return () => clearInterval(interval);
  }, [isPlaying, currentStep, steps.length, speedIndex]);

  if (!visible || steps.length === 0) return null;

  const step = steps[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep >= steps.length - 1;

  const isMST = title.toLowerCase().includes('mst') || title.toLowerCase().includes("prim");
  const isKnapsack = title.toLowerCase().includes('knapsack') || title.toLowerCase().includes('supply');
  const isScheduler = title.toLowerCase().includes('scheduler') || title.toLowerCase().includes('deadline');
  const isRoute = title.toLowerCase().includes('a*') || title.toLowerCase().includes('route');

  const algoKey: string = isMST ? 'mst' : isKnapsack ? 'knapsack' : isScheduler ? 'scheduler' : 'route';
  const concept = ALGO_CONCEPTS[algoKey];

  // Result summary from the last step's metadata
  const lastStep = steps[steps.length - 1];
  const resultSummary = (() => {
    if (isMST) {
      const m = lastStep.metadata;
      if (m.reachable != null && m.total != null) {
        return `${m.reachable} of ${m.total} barangays reachable via ${m.mstEdgeCount ?? '?'} roads${(m.unreachable?.length ?? 0) > 0 ? ` · ${m.unreachableNames?.join(', ')} cut off` : ''}`;
      }
    }
    if (isKnapsack) {
      const m = lastStep.metadata;
      return m.overallUtilization != null
        ? `${m.overallUtilization}% fleet utilization · ${m.totalLoaded ?? '?'} kg loaded`
        : null;
    }
    if (isScheduler) {
      const m = lastStep.metadata;
      return m.onTimeCount != null
        ? `${m.onTimeCount} of ${m.totalDeployments} on time · ${m.lateCount} late`
        : null;
    }
    if (isRoute) {
      const m = lastStep.metadata;
      return m.totalMinutes != null
        ? `${m.totalMinutes} min · ${m.path != null ? (m.path.length - 1) : '?'} hops · ${m.nodesExpanded ?? '?'} nodes expanded`
        : m.unreachable
        ? 'No passable route found'
        : null;
    }
    return null;
  })();

  // ── Panel renderers ─────────────────────────────────────────────────────────

  const renderMSTPanel = () => {
    const queue: {
      edgeName: string;
      edgeId: string;
      weight: number;
      baseWeight: number;
      modifier: number;
      roadClass: string;
      roadStatus: string;
      toName: string;
      willSkip?: boolean;
    }[] = step.metadata.queueSnapshot ?? [];

    const completedIds = new Set<string>(step.completedEdgeIds);
    const visitedCount: number = step.metadata.visitedCount ?? 0;
    const totalNodes: number = step.metadata.totalNodes ?? 0;

    return (
      <View style={styles.panelContainer}>
        {/* Progress banner */}
        <View style={styles.progressBanner}>
          <MonoText size={12} bold color={Colors.success}>
            {visitedCount}/{totalNodes} BARANGAYS IN NETWORK
          </MonoText>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, {
              width: `${totalNodes > 0 ? (visitedCount / totalNodes) * 100 : 0}%`,
              backgroundColor: Colors.success,
            }]} />
          </View>
        </View>

        <UIText weight="bold" size={12} color={Colors.textSecondary} style={styles.tableLabel}>
          PRIORITY QUEUE — MIN-HEAP (CHEAPEST EDGE FIRST)
        </UIText>

        {queue.length === 0 ? (
          <UIText size={13} color={Colors.textMuted} style={{ marginTop: Spacing.sm }}>
            {step.type === 'complete' ? 'Queue exhausted — MST complete.' : 'Queue empty.'}
          </UIText>
        ) : (
          <>
            {/* Table header */}
            <View style={styles.tableHeader}>
              <UIText size={10} weight="bold" color={Colors.textMuted} style={{ flex: 2.5 }}>ROAD</UIText>
              <MonoText size={10} bold color={Colors.textMuted} style={{ flex: 1, textAlign: 'center' }}>BASE</MonoText>
              <MonoText size={10} bold color={Colors.textMuted} style={{ flex: 0.8, textAlign: 'center' }}>MOD</MonoText>
              <MonoText size={10} bold color={Colors.textMuted} style={{ flex: 1, textAlign: 'center' }}>COST</MonoText>
              <UIText size={10} weight="bold" color={Colors.textMuted} style={{ flex: 1.2, textAlign: 'right' }}>STATUS</UIText>
            </View>

            {queue.slice(0, 8).map((e, idx) => {
              const isTop = idx === 0;
              const isDone = completedIds.has(e.edgeId);
              const willSkip = e.willSkip ?? false;
              const rowColor = isDone ? Colors.success : isTop ? Colors.accent : willSkip ? Colors.muted : Colors.textPrimary;

              let RoadIcon = RoadPassable;
              if (e.roadStatus === 'damaged') RoadIcon = RoadDamaged;

              return (
                <View
                  key={e.edgeId + idx}
                  style={[
                    styles.tableRow,
                    isTop && styles.tableRowActive,
                    isDone && styles.tableRowDone,
                  ]}
                >
                  <View style={{ flex: 2.5, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <RoadIcon size={14} color={rowColor} />
                    <UIText size={11} color={rowColor} style={{ flex: 1 }} numberOfLines={1}>
                      {e.edgeName}
                    </UIText>
                  </View>
                  <MonoText size={11} color={rowColor} style={{ flex: 1, textAlign: 'center' }}>
                    {e.baseWeight.toFixed(1)}
                  </MonoText>
                  <MonoText size={11} color={e.modifier > 1 ? Colors.danger : rowColor} style={{ flex: 0.8, textAlign: 'center' }}>
                    {e.modifier}×
                  </MonoText>
                  <MonoText size={12} bold color={isTop ? Colors.accent : rowColor} style={{ flex: 1, textAlign: 'center' }}>
                    {e.weight.toFixed(2)}
                  </MonoText>
                  <UIText size={10} color={rowColor} style={{ flex: 1.2, textAlign: 'right' }}>
                    {isDone ? 'IN MST' : isTop ? 'NEXT' : willSkip ? 'SKIP' : 'WAITING'}
                  </UIText>
                </View>
              );
            })}
            {queue.length > 8 && (
              <UIText size={11} color={Colors.textMuted} style={{ marginTop: Spacing.xs }}>
                +{queue.length - 8} more in queue…
              </UIText>
            )}
          </>
        )}
      </View>
    );
  };

  const renderKnapsackPanel = () => {
    const allocTable: { truckId: string; loadedKg: number; capacityKg: number; utilizationPct: number }[] =
      step.metadata.allocationTable ?? [];
    const rankedBundles: {
      barangayName: string;
      supplyType: string;
      ratio: number;
      urgencyScore: number;
      distanceCost: number;
      weightKg: number;
      done?: boolean;
      active?: boolean;
    }[] = step.metadata.rankedBundles ?? [];

    const truckLabels: Record<string, string> = {};
    [...useOperationStore.getState().trucks].forEach((t) => {
      truckLabels[t.id] = t.label;
    });

    const getSupplyIcon = (type: string) => {
      switch (type) {
        case 'food': return SupplyFood;
        case 'water': return SupplyWater;
        case 'medical': return SupplyMedical;
        case 'rescue': return SupplyRescue;
        default: return SupplyFood;
      }
    };

    return (
      <View style={styles.panelContainer}>
        {/* Truck allocation bars */}
        <UIText weight="bold" size={12} color={Colors.textSecondary} style={styles.tableLabel}>
          FLEET CARGO ALLOCATION
        </UIText>
        {allocTable.map((alloc, idx) => {
          const isActive = idx === (step.metadata.truckIndex ?? -1);
          return (
            <Card key={alloc.truckId} style={[styles.dataCard, isActive && styles.activeCard]}>
              <View style={styles.rowBetween}>
                <View style={styles.rowAlign}>
                  {alloc.utilizationPct >= 80 ? (
                    <TruckLoaded size={22} color={isActive ? Colors.accent : Colors.success} />
                  ) : alloc.utilizationPct > 0 ? (
                    <TruckEnRoute size={22} color={isActive ? Colors.accent : Colors.textPrimary} />
                  ) : (
                    <TruckIdle size={22} color={Colors.muted} />
                  )}
                  <UIText size={13} weight="medium" style={{ marginLeft: Spacing.sm }}>
                    {truckLabels[alloc.truckId] ?? alloc.truckId}
                  </UIText>
                </View>
                <MonoText size={12} bold color={isActive ? Colors.accent : alloc.utilizationPct >= 80 ? Colors.success : Colors.textPrimary}>
                  {alloc.loadedKg.toFixed(0)} / {alloc.capacityKg} kg
                </MonoText>
              </View>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, {
                  width: `${alloc.utilizationPct}%`,
                  backgroundColor: isActive ? Colors.accent : alloc.utilizationPct >= 80 ? Colors.success : Colors.info,
                }]} />
              </View>
              <MonoText size={10} color={Colors.textMuted} style={{ marginTop: 2 }}>
                {alloc.utilizationPct.toFixed(1)}% full
              </MonoText>
            </Card>
          );
        })}

        {/* Ranked bundles */}
        <UIText weight="bold" size={12} color={Colors.textSecondary} style={[styles.tableLabel, { marginTop: Spacing.md }]}>
          SUPPLY BUNDLES — SORTED BY URGENCY ÷ DISTANCE RATIO
        </UIText>
        <View style={styles.tableHeader}>
          <UIText size={10} weight="bold" color={Colors.textMuted} style={{ flex: 2 }}>BARANGAY / SUPPLY</UIText>
          <MonoText size={10} bold color={Colors.textMuted} style={{ flex: 1, textAlign: 'center' }}>URG</MonoText>
          <MonoText size={10} bold color={Colors.textMuted} style={{ flex: 1, textAlign: 'center' }}>DIST</MonoText>
          <MonoText size={10} bold color={Colors.textMuted} style={{ flex: 1, textAlign: 'right' }}>RATIO</MonoText>
        </View>
        {rankedBundles.slice(0, 8).map((b, idx) => {
          const SupIcon = getSupplyIcon(b.supplyType);
          const rowColor = b.active ? Colors.accent : b.done ? Colors.success : Colors.textMuted;
          return (
            <View key={`${b.barangayName}-${b.supplyType}-${idx}`}
              style={[styles.tableRow, b.active && styles.tableRowActive, b.done && !b.active && styles.tableRowDone]}
            >
              <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <SupIcon size={14} color={rowColor} />
                <UIText size={11} color={rowColor} numberOfLines={1} style={{ flex: 1 }}>
                  {b.barangayName}
                </UIText>
              </View>
              <MonoText size={11} color={rowColor} style={{ flex: 1, textAlign: 'center' }}>{b.urgencyScore}</MonoText>
              <MonoText size={11} color={rowColor} style={{ flex: 1, textAlign: 'center' }}>{b.distanceCost.toFixed(1)}</MonoText>
              <MonoText size={12} bold color={b.active ? Colors.accent : rowColor} style={{ flex: 1, textAlign: 'right' }}>
                {b.ratio.toFixed(2)}
              </MonoText>
            </View>
          );
        })}
      </View>
    );
  };

  const renderSchedulerPanel = () => {
    const schedule: {
      slot: number;
      truckLane: number;
      barangayId: string;
      startFormatted: string;
      endFormatted: string;
      deadlineFormatted: string;
      onTime: boolean;
      priority: number;
      minutesUntilDeadline: number;
    }[] = step.metadata.scheduleBuilt ?? [];

    const rankedList: {
      rank: number;
      barangayId: string;
      deadlineFormatted: string;
      minutesUntilDeadline: number;
      priority: number;
      estimatedDurationMin: number;
      onTime: boolean | null;
    }[] = step.metadata.rankedList ?? [];

    const onTimeCount: number = step.metadata.onTimeCount ?? 0;
    const lateCount: number = step.metadata.lateCount ?? 0;

    return (
      <View style={styles.panelContainer}>
        {/* Summary bar */}
        {(onTimeCount + lateCount) > 0 && (
          <View style={styles.rowBetween}>
            <View style={[styles.summaryBadge, { backgroundColor: 'rgba(46,204,113,0.15)', borderColor: Colors.success }]}>
              <MonoText size={12} bold color={Colors.success}>{onTimeCount} ON TIME</MonoText>
            </View>
            {lateCount > 0 && (
              <View style={[styles.summaryBadge, { backgroundColor: 'rgba(231,76,60,0.15)', borderColor: Colors.danger }]}>
                <MonoText size={12} bold color={Colors.danger}>{lateCount} LATE</MonoText>
              </View>
            )}
          </View>
        )}

        {/* EDF sorted list */}
        <UIText weight="bold" size={12} color={Colors.textSecondary} style={styles.tableLabel}>
          DEPLOYMENT QUEUE — EARLIEST DEADLINE FIRST
        </UIText>
        <View style={styles.tableHeader}>
          <MonoText size={10} bold color={Colors.textMuted} style={{ width: 24 }}>#</MonoText>
          <UIText size={10} weight="bold" color={Colors.textMuted} style={{ flex: 2 }}>BARANGAY</UIText>
          <MonoText size={10} bold color={Colors.textMuted} style={{ flex: 1.2, textAlign: 'center' }}>DEADLINE</MonoText>
          <MonoText size={10} bold color={Colors.textMuted} style={{ flex: 0.8, textAlign: 'center' }}>PRIO</MonoText>
          <UIText size={10} weight="bold" color={Colors.textMuted} style={{ flex: 1, textAlign: 'right' }}>STATUS</UIText>
        </View>
        {rankedList.map((r) => {
          const isActive = step.metadata.deployment?.barangayId === r.barangayId;
          const rowColor = isActive ? Colors.accent
            : r.onTime === true ? Colors.success
            : r.onTime === false ? Colors.danger
            : Colors.textMuted;

          return (
            <View key={r.barangayId + r.rank}
              style={[styles.tableRow, isActive && styles.tableRowActive]}
            >
              <MonoText size={11} color={rowColor} style={{ width: 24 }}>{r.rank}</MonoText>
              <UIText size={11} color={rowColor} style={{ flex: 2 }} numberOfLines={1}>{r.barangayId}</UIText>
              <MonoText size={10} color={rowColor} style={{ flex: 1.2, textAlign: 'center' }}>
                {r.deadlineFormatted}
              </MonoText>
              <MonoText size={11} bold color={rowColor} style={{ flex: 0.8, textAlign: 'center' }}>
                {r.priority}/5
              </MonoText>
              <UIText size={10} weight="bold" color={rowColor} style={{ flex: 1, textAlign: 'right' }}>
                {r.onTime === null ? 'QUEUED' : r.onTime ? 'ON TIME' : 'LATE'}
              </UIText>
            </View>
          );
        })}

        {/* Gantt chart — simple bar visualization */}
        {schedule.length > 0 && (
          <>
            <UIText weight="bold" size={12} color={Colors.textSecondary} style={[styles.tableLabel, { marginTop: Spacing.md }]}>
              GANTT CHART
            </UIText>
            {schedule.map((s) => (
              <View key={s.slot} style={[styles.ganttRow]}>
                <View style={[styles.rowAlign, { width: 80 }]}>
                  <TruckEnRoute size={14} color={s.onTime ? Colors.success : Colors.danger} />
                  <MonoText size={10} color={Colors.textSecondary} style={{ marginLeft: 4 }}>
                    L{s.truckLane}
                  </MonoText>
                </View>
                <UIText size={11} color={s.onTime ? Colors.success : Colors.danger} numberOfLines={1} style={{ flex: 1 }}>
                  {s.barangayId}
                </UIText>
                <View style={[styles.ganttBarBg, { flex: 2 }]}>
                  <View style={[
                    styles.ganttBarFill,
                    { backgroundColor: s.onTime ? Colors.success : Colors.danger, width: '100%' }
                  ]} />
                </View>
                <MonoText size={10} color={s.onTime ? Colors.success : Colors.danger} style={{ marginLeft: 6 }}>
                  {s.onTime ? 'OK' : 'LATE'}
                </MonoText>
              </View>
            ))}
          </>
        )}
      </View>
    );
  };

  const renderAStarPanel = () => {
    const openSetSnapshot: {
      nodeId: string;
      nodeName: string;
      g: number | null;
      h: number | null;
      f: number | null;
      state: 'expanding' | 'open' | 'closed' | 'unvisited';
    }[] = step.metadata.openSetSnapshot ?? [];

    const expandedCount: number = step.metadata.expandedCount ?? 0;
    const currentG: number | null = step.metadata.g ?? null;
    const currentH: number | null = step.metadata.h ?? null;
    const currentF: number | null = step.metadata.f ?? null;

    // Sort: expanding first, then open, then closed, then unvisited
    const stateOrder: Record<string, number> = { expanding: 0, open: 1, closed: 2, unvisited: 3 };
    const sorted = [...openSetSnapshot].sort((a, b) => stateOrder[a.state] - stateOrder[b.state]);

    return (
      <View style={styles.panelContainer}>
        {/* Active node details */}
        {currentG !== null && (
          <Card style={[styles.dataCard, styles.activeCard]}>
            <UIText size={11} weight="bold" color={Colors.accent} style={{ marginBottom: 6 }}>
              EXPANDING NODE
            </UIText>
            <View style={styles.scoreRow}>
              <View style={styles.scoreBox}>
                <MonoText size={20} bold color={Colors.success}>{currentG}</MonoText>
                <UIText size={10} color={Colors.textMuted}>g — cost from start (min)</UIText>
              </View>
              <View style={styles.scorePlus}>
                <UIText size={18} color={Colors.textMuted}>+</UIText>
              </View>
              <View style={styles.scoreBox}>
                <MonoText size={20} bold color={Colors.info}>{currentH}</MonoText>
                <UIText size={10} color={Colors.textMuted}>h — haversine estimate (min)</UIText>
              </View>
              <View style={styles.scorePlus}>
                <UIText size={18} color={Colors.textMuted}>=</UIText>
              </View>
              <View style={styles.scoreBox}>
                <MonoText size={20} bold color={Colors.accent}>{currentF}</MonoText>
                <UIText size={10} color={Colors.textMuted}>f = total estimate (min)</UIText>
              </View>
            </View>
          </Card>
        )}

        <UIText size={11} color={Colors.textMuted} style={{ marginBottom: Spacing.xs }}>
          {expandedCount} node{expandedCount !== 1 ? 's' : ''} expanded so far
        </UIText>

        {/* Node table */}
        <UIText weight="bold" size={12} color={Colors.textSecondary} style={styles.tableLabel}>
          OPEN / CLOSED SET TABLE
        </UIText>
        <View style={styles.tableHeader}>
          <UIText size={10} weight="bold" color={Colors.textMuted} style={{ flex: 2 }}>BARANGAY</UIText>
          <MonoText size={10} bold color={Colors.success} style={{ flex: 0.7, textAlign: 'center' }}>g</MonoText>
          <MonoText size={10} bold color={Colors.info} style={{ flex: 0.7, textAlign: 'center' }}>h</MonoText>
          <MonoText size={10} bold color={Colors.accent} style={{ flex: 0.7, textAlign: 'center' }}>f</MonoText>
          <UIText size={10} weight="bold" color={Colors.textMuted} style={{ flex: 1.4, textAlign: 'right' }}>STATE</UIText>
        </View>

        {sorted.map((node) => {
          const stateColor =
            node.state === 'expanding' ? Colors.accent
            : node.state === 'open' ? Colors.info
            : node.state === 'closed' ? Colors.success
            : Colors.textMuted;

          const stateLabel =
            node.state === 'expanding' ? 'EXPANDING'
            : node.state === 'open' ? 'OPEN SET'
            : node.state === 'closed' ? 'CLOSED'
            : 'UNVISITED';

          return (
            <View
              key={node.nodeId}
              style={[
                styles.tableRow,
                node.state === 'expanding' && styles.tableRowActive,
                node.state === 'closed' && styles.tableRowDone,
              ]}
            >
              <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <BarangayNode size={14} color={stateColor} />
                <UIText size={11} color={stateColor} numberOfLines={1} style={{ flex: 1 }}>
                  {node.nodeName}
                </UIText>
              </View>
              <MonoText size={11} color={Colors.success} style={{ flex: 0.7, textAlign: 'center' }}>
                {node.g !== null ? node.g : '–'}
              </MonoText>
              <MonoText size={11} color={Colors.info} style={{ flex: 0.7, textAlign: 'center' }}>
                {node.h !== null ? node.h : '–'}
              </MonoText>
              <MonoText size={12} bold color={node.state === 'expanding' ? Colors.accent : (node.f !== null ? Colors.textPrimary : Colors.textMuted)} style={{ flex: 0.7, textAlign: 'center' }}>
                {node.f !== null ? node.f : '–'}
              </MonoText>
              <UIText size={10} weight="bold" color={stateColor} style={{ flex: 1.4, textAlign: 'right' }}>
                {stateLabel}
              </UIText>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="formSheet">
      <SafeAreaView style={styles.container}>
        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            {icon}
            <UIText weight="bold" size={18} style={styles.title}>{title}</UIText>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <CloseIcon size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <UIText size={13} color={Colors.textSecondary} style={styles.desc}>{description}</UIText>
          {resultSummary && (
            <View style={styles.resultBanner}>
              <MonoText size={12} bold color={Colors.accent}>{resultSummary.toUpperCase()}</MonoText>
            </View>
          )}
        </View>

        {/* ── Algorithm Concept Card ── */}
        <View style={styles.conceptCard}>
          <UIText size={11} weight="bold" color={Colors.textSecondary} style={{ marginBottom: 4 }}>
            HOW IT WORKS
          </UIText>
          <UIText size={12} color={Colors.textPrimary} style={{ lineHeight: 17, marginBottom: 6 }}>
            {concept.how}
          </UIText>
          <UIText size={11} color={Colors.accent} style={{ lineHeight: 15 }}>
            {concept.why}
          </UIText>
        </View>

        {/* ── Step Explanation ── */}
        <View style={styles.explanationBanner}>
          <View style={styles.rowBetween}>
            <MonoText size={10} bold color={Colors.accent}>
              STEP {currentStep + 1} / {steps.length}
            </MonoText>
            <View style={styles.stepTypePill}>
              <MonoText size={10} color={Colors.textMuted}>{step.type.toUpperCase()}</MonoText>
            </View>
          </View>
          <UIText size={14} style={[styles.stepLabel, { marginTop: Spacing.xs }]}>
            {step.label}
          </UIText>
        </View>

        {/* ── Data Panel (scrollable) ── */}
        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          {isMST && renderMSTPanel()}
          {isKnapsack && renderKnapsackPanel()}
          {isScheduler && renderSchedulerPanel()}
          {isRoute && renderAStarPanel()}
        </ScrollView>

        {/* ── Footer: Playback + Apply ── */}
        <View style={styles.footer}>
          <View style={styles.playbackRow}>
            {/* Step back */}
            <TouchableOpacity
              onPress={() => { setIsPlaying(false); setCurrentStep((s) => Math.max(0, s - 1)); }}
              style={styles.iconBtn}
              disabled={isFirst}
            >
              <StepBack size={28} color={isFirst ? Colors.muted : Colors.textPrimary} />
            </TouchableOpacity>

            {/* Play / Pause */}
            <TouchableOpacity
              onPress={() => setIsPlaying(!isPlaying)}
              style={styles.iconBtn}
              disabled={isLast}
            >
              {isPlaying
                ? <PausePlayback size={36} color={Colors.accent} />
                : <PlayStep size={36} color={isLast ? Colors.muted : Colors.textPrimary} />
              }
            </TouchableOpacity>

            {/* Step forward */}
            <TouchableOpacity
              onPress={() => { setIsPlaying(false); setCurrentStep((s) => Math.min(steps.length - 1, s + 1)); }}
              style={styles.iconBtn}
              disabled={isLast}
            >
              <StepForward size={28} color={isLast ? Colors.muted : Colors.textPrimary} />
            </TouchableOpacity>

            {/* Speed selector */}
            <View style={styles.speedSelector}>
              {SPEED_OPTIONS.map((opt, idx) => (
                <TouchableOpacity
                  key={opt.label}
                  style={[styles.speedBtn, idx === speedIndex && styles.speedBtnActive]}
                  onPress={() => setSpeedIndex(idx)}
                >
                  <MonoText size={11} bold color={idx === speedIndex ? Colors.bg : Colors.textSecondary}>
                    {opt.label}
                  </MonoText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Button
            label="Apply to Map"
            onPress={() => { onApply(); onClose(); }}
            icon={icon}
            style={styles.applyBtn}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surfaceRaised,
  },
  header: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    marginLeft: Spacing.sm,
    flex: 1,
  },
  closeBtn: {
    padding: Spacing.xs,
    minHeight: 48,
    minWidth: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  desc: {
    lineHeight: 18,
    marginBottom: Spacing.sm,
  },
  resultBanner: {
    marginTop: Spacing.xs,
    backgroundColor: 'rgba(232, 184, 75, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(232, 184, 75, 0.3)',
    borderRadius: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  conceptCard: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  explanationBanner: {
    backgroundColor: Colors.bg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  stepLabel: {
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  stepTypePill: {
    backgroundColor: Colors.surfaceRaised,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 8,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  panelContainer: {
    flex: 1,
  },
  progressBanner: {
    marginBottom: Spacing.md,
  },
  tableLabel: {
    marginBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.border,
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: Spacing.sm,
    borderBottomWidth: 1,
    borderColor: Colors.border,
  },
  tableRowActive: {
    backgroundColor: 'rgba(232, 184, 75, 0.08)',
    borderColor: Colors.accent,
    borderRadius: 6,
  },
  tableRowDone: {
    opacity: 0.6,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowAlign: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dataCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderColor: Colors.border,
    borderWidth: 1,
  },
  activeCard: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(232, 184, 75, 0.05)',
  },
  progressBarBg: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    marginTop: Spacing.sm,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  summaryBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 4,
  },
  scoreBox: {
    alignItems: 'center',
    flex: 1,
  },
  scorePlus: {
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  ganttRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    gap: Spacing.xs,
  },
  ganttBarBg: {
    height: 12,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  ganttBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceRaised,
  },
  playbackRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  iconBtn: {
    padding: Spacing.xs,
    minHeight: 48,
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speedSelector: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginLeft: Spacing.sm,
  },
  speedBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 40,
  },
  speedBtnActive: {
    backgroundColor: Colors.accent,
  },
  applyBtn: {
    width: '100%',
  },
});
