// stores/useOperationStore.ts — Primary operational state store.
// Holds all live data: barangays, roads, reports, trucks, and algorithm results.

import { create } from 'zustand';
import type {
  BarangayState,
  RoadState,
  Report,
  Truck,
  Operation,
  PrimsResult,
  KnapsackResult,
  SchedulerResult,
  AStarResult,
} from '@/types';
import { DEMO_BARANGAYS, DEMO_ROADS, DEMO_TRUCKS, DEMO_OPERATION } from '@/lib/seedData';
import { runPrims } from '@/lib/algorithms/prims';
import { runFractionalKnapsack } from '@/lib/algorithms/fractionalKnapsack';
import { runTaskScheduler } from '@/lib/algorithms/taskScheduler';
import { runAStar } from '@/lib/algorithms/aStar';
import { buildRoadGraph } from '@/lib/graph/roadGraph';

export type OperationEventType = 'report' | 'dispatch' | 'algo' | 'critical' | 'resolved';

export interface OperationEvent {
  id: string;
  type: OperationEventType;
  description: string;
  timestamp: string;
  algoType?: 'mst' | 'knapsack' | 'scheduler' | 'route';
  barangayId?: string;
  truckId?: string;
}

interface OperationState {
  activeOperation: Operation | null;
  barangays: Map<string, BarangayState>;
  roads: Map<string, RoadState>;
  reports: Report[];
  trucks: Truck[];
  operationEvents: OperationEvent[];

  // Algorithm results (null = not yet run)
  mstResult: PrimsResult | null;
  knapsackResult: KnapsackResult | null;
  scheduleResult: SchedulerResult | null;
  routeResult: AStarResult | null;
  routeTargetId: string | null;

  // Actions
  initializeDemoData: () => void;
  applyReport: (report: Report) => void;
  runPrims: () => void;
  runKnapsack: () => void;
  runScheduler: () => void;
  runAStar: (targetId: string) => void;
  dispatchTruck: (truckId: string, barangayId: string) => void;
  flagCritical: (barangayId: string) => void;
  markResolved: (barangayId: string) => void;
  logEvent: (event: Omit<OperationEvent, 'id' | 'timestamp'>) => void;
}

export const useOperationStore = create<OperationState>((set, get) => ({
  activeOperation: null,
  barangays: new Map(),
  roads: new Map(),
  reports: [],
  trucks: [],
  operationEvents: [],
  mstResult: null,
  knapsackResult: null,
  scheduleResult: null,
  routeResult: null,
  routeTargetId: null,

  logEvent: (event) => {
    const entry: OperationEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...event,
    };
    set((state) => ({
      operationEvents: [entry, ...state.operationEvents].slice(0, 200), // cap at 200 events
    }));
  },

  initializeDemoData: () => {
    const barangayMap = new Map(DEMO_BARANGAYS.map((b) => [b.id, b]));
    const roadMap = new Map(DEMO_ROADS.map((r) => [r.id, r]));
    const initEvents: OperationEvent[] = [
      {
        id: 'evt-init-1',
        type: 'report',
        description: 'Operation Bagyo Carina Response activated. Demo data loaded.',
        timestamp: new Date(Date.now() - 90 * 60000).toISOString(),
        barangayId: undefined,
      },
      {
        id: 'evt-init-2',
        type: 'report',
        description: 'Report received from Santa Cruz — chest-level flooding, 4 deaths.',
        timestamp: new Date(Date.now() - 3 * 60000).toISOString(),
        barangayId: 'brgy-3',
      },
      {
        id: 'evt-init-3',
        type: 'report',
        description: 'Report received from Binondo — impassable flooding, 8 deaths.',
        timestamp: new Date(Date.now() - 22 * 60000).toISOString(),
        barangayId: 'brgy-4',
      },
      {
        id: 'evt-init-4',
        type: 'dispatch',
        description: 'Medical Van Charlie dispatched to Binondo. ETA 12 min.',
        timestamp: new Date(Date.now() - 20 * 60000).toISOString(),
        truckId: 'truck-3',
        barangayId: 'brgy-4',
      },
    ];
    set({
      activeOperation: DEMO_OPERATION,
      barangays: barangayMap,
      roads: roadMap,
      trucks: DEMO_TRUCKS,
      operationEvents: initEvents,
    });
  },

  applyReport: (report: Report) => {
    set((state) => {
      const barangays = new Map(state.barangays);
      const existing = barangays.get(report.barangayId);
      if (existing) {
        barangays.set(report.barangayId, {
          ...existing,
          floodLevel: report.floodLevel,
          casualties: report.casualties,
          suppliesNeeded: report.suppliesNeeded,
          lastReportAt: report.submittedAt,
        });
      }

      const roads = new Map(state.roads);
      for (const rs of report.roadStatuses) {
        const road = roads.get(rs.roadId);
        if (road) roads.set(rs.roadId, { ...road, status: rs.status });
      }

      const bName = existing?.name ?? report.barangayId;
      const casualties = report.casualties.deaths > 0 ? ` — ${report.casualties.deaths} deaths reported` : '';
      const newEvent: OperationEvent = {
        id: `evt-${Date.now()}`,
        type: 'report',
        description: `Report from ${bName}: ${report.floodLevel} flood level. ${report.casualties.affected} affected${casualties}.`,
        timestamp: report.submittedAt,
        barangayId: report.barangayId,
      };

      return {
        barangays,
        roads,
        reports: [report, ...state.reports],
        operationEvents: [newEvent, ...state.operationEvents],
      };
    });
  },

  runPrims: () => {
    const { barangays, roads, logEvent } = get();
    const nodes = [...barangays.values()];
    const edges = [...roads.values()];
    if (nodes.length === 0) return;
    const rootId = nodes[0].id;
    const result = runPrims({ nodes, edges, rootId });
    set({ mstResult: result });
    logEvent({
      type: 'algo',
      description: `MST Network computed: ${result.explanation}`,
      algoType: 'mst',
    });
  },

  runKnapsack: () => {
    const { barangays, trucks, logEvent } = get();
    const input = {
      trucks: trucks.map((t) => ({
        id: t.id,
        capacityKg: t.capacityKg,
        capacityVol: t.capacityVol,
      })),
      barangays: [...barangays.values()].map((b) => ({
        id: b.id,
        name: b.name,
        urgencyScore: b.urgencyScore,
        distanceCost: 5.0, // In production, derive from A* result
        suppliesNeeded: b.suppliesNeeded.map((s) => ({
          type: s,
          weightKg: 200,
          volumeL: 400,
          units: 50,
        })),
      })),
    };
    const result = runFractionalKnapsack(input);
    set({ knapsackResult: result });
    const allocated = result.allocations.filter((a) => a.manifest.length > 0).length;
    logEvent({
      type: 'algo',
      description: `Supply Allocator run: ${allocated} truck${allocated !== 1 ? 's' : ''} allocated. ${result.unmetNeeds.length} unmet supply need${result.unmetNeeds.length !== 1 ? 's' : ''}.`,
      algoType: 'knapsack',
    });
  },

  runScheduler: () => {
    const { trucks, barangays, logEvent } = get();
    const now = Math.floor(Date.now() / 1000);
    const deployments = [...barangays.values()]
      .filter((b) => b.urgencyScore > 20)
      .map((b, i) => ({
        id: `dep-${b.id}`,
        barangayId: b.id,
        deadline: now + (i + 1) * 3600,
        priority: Math.min(5, Math.ceil(b.urgencyScore / 20)),
        estimatedDurationMin: 30 + i * 15,
      }));
    const result = runTaskScheduler({
      deployments,
      availableTrucks: Math.max(1, trucks.length),
    });
    set({ scheduleResult: result });
    logEvent({
      type: 'algo',
      description: `Deployment Schedule computed: ${result.explanation}`,
      algoType: 'scheduler',
    });
  },

  runAStar: (targetId: string) => {
    const { barangays, roads, logEvent } = get();
    const nodes = [...barangays.values()];
    const edges = [...roads.values()];
    if (nodes.length === 0) return;
    const graph = buildRoadGraph(edges);
    const coordinates = new Map(nodes.map((n) => [n.id, n.coordinate]));
    const nodeNames = new Map(nodes.map((n) => [n.id, n.name]));
    const sourceId = nodes[0].id;
    const result = runAStar({ graph, sourceId, targetId, coordinates }, nodeNames);
    set({ routeResult: result, routeTargetId: targetId });
    logEvent({
      type: 'algo',
      description: `Route computed: ${result.explanation}`,
      algoType: 'route',
      barangayId: targetId,
    });
  },

  dispatchTruck: (truckId: string, barangayId: string) => {
    const { barangays, logEvent } = get();
    const truckState = get().trucks.find((t) => t.id === truckId);
    const bName = barangays.get(barangayId)?.name ?? barangayId;
    set((state) => ({
      trucks: state.trucks.map((t) =>
        t.id === truckId
          ? { ...t, status: 'enroute' as const, assignedBarangayId: barangayId, etaMinutes: 30 }
          : t,
      ),
    }));
    logEvent({
      type: 'dispatch',
      description: `${truckState?.label ?? truckId} dispatched to ${bName}. ETA: 30 min.`,
      truckId,
      barangayId,
    });
  },

  flagCritical: (barangayId: string) => {
    const { barangays, logEvent } = get();
    const bName = barangays.get(barangayId)?.name ?? barangayId;
    logEvent({
      type: 'critical',
      description: `${bName} flagged as CRITICAL by coordinator.`,
      barangayId,
    });
  },

  markResolved: (barangayId: string) => {
    const { barangays, logEvent } = get();
    const bName = barangays.get(barangayId)?.name ?? barangayId;
    logEvent({
      type: 'resolved',
      description: `${bName} marked as resolved. Situation stabilized.`,
      barangayId,
    });
  },
}));
