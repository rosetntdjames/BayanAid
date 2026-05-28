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

interface OperationState {
  activeOperation: Operation | null;
  barangays: Map<string, BarangayState>;
  roads: Map<string, RoadState>;
  reports: Report[];
  trucks: Truck[];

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
}

export const useOperationStore = create<OperationState>((set, get) => ({
  activeOperation: null,
  barangays: new Map(),
  roads: new Map(),
  reports: [],
  trucks: [],
  mstResult: null,
  knapsackResult: null,
  scheduleResult: null,
  routeResult: null,
  routeTargetId: null,

  initializeDemoData: () => {
    const barangayMap = new Map(DEMO_BARANGAYS.map((b) => [b.id, b]));
    const roadMap = new Map(DEMO_ROADS.map((r) => [r.id, r]));
    set({
      activeOperation: DEMO_OPERATION,
      barangays: barangayMap,
      roads: roadMap,
      trucks: DEMO_TRUCKS,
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

      return {
        barangays,
        roads,
        reports: [report, ...state.reports],
      };
    });
  },

  runPrims: () => {
    const { barangays, roads } = get();
    const nodes = [...barangays.values()];
    const edges = [...roads.values()];
    if (nodes.length === 0) return;
    const rootId = nodes[0].id;
    const result = runPrims({ nodes, edges, rootId });
    set({ mstResult: result });
  },

  runKnapsack: () => {
    const { barangays, trucks } = get();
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
  },

  runScheduler: () => {
    const { trucks, barangays } = get();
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
  },

  runAStar: (targetId: string) => {
    const { barangays, roads } = get();
    const nodes = [...barangays.values()];
    const edges = [...roads.values()];
    if (nodes.length === 0) return;
    const graph = buildRoadGraph(edges);
    const coordinates = new Map(nodes.map((n) => [n.id, n.coordinate]));
    const nodeNames = new Map(nodes.map((n) => [n.id, n.name]));
    const sourceId = nodes[0].id; // Operations center = first barangay (Poblacion)
    const result = runAStar({ graph, sourceId, targetId, coordinates }, nodeNames);
    set({ routeResult: result, routeTargetId: targetId });
  },

  dispatchTruck: (truckId: string, barangayId: string) => {
    set((state) => ({
      trucks: state.trucks.map((t) =>
        t.id === truckId
          ? { ...t, status: 'enroute' as const, assignedBarangayId: barangayId, etaMinutes: 30 }
          : t,
      ),
    }));
  },
}));
