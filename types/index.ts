// types/index.ts — All shared types for BayanAid. Never redefine these elsewhere.

export type FloodLevel = 'none' | 'knee' | 'chest' | 'impassable';
export type RoadStatus = 'passable' | 'damaged' | 'flooded' | 'blocked';
export type SupplyType = 'food' | 'water' | 'medical' | 'rescue';
export type ReportSource = 'captain' | 'coordinator' | 'crowdsourced';
export type UserRole = 'coordinator' | 'captain';

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface BarangayNode {
  id: string;
  name: string;
  coordinate: Coordinate;
  population: number;
}

export interface RoadEdge {
  id: string;
  sourceId: string;
  targetId: string;
  classification: 'national' | 'provincial' | 'barangay';
  distanceKm: number;
  status: RoadStatus;
}

export interface CasualtyData {
  affected: number;
  displaced: number;
  injured: number;
  deaths: number;
}

export interface Report {
  id: string;
  barangayId: string;
  floodLevel: FloodLevel;
  roadStatuses: { roadId: string; status: RoadStatus }[];
  casualties: CasualtyData;
  suppliesNeeded: SupplyType[];
  photoUrl?: string;
  submittedAt: string;
  source: ReportSource;
}

export interface BarangayState extends BarangayNode {
  floodLevel: FloodLevel;
  casualties: CasualtyData;
  suppliesNeeded: SupplyType[];
  lastReportAt: string | null;
  urgencyScore: number;
}

export interface RoadState extends RoadEdge {}

export interface Truck {
  id: string;
  label: string;
  capacityKg: number;
  capacityVol: number;
  status: 'idle' | 'loaded' | 'enroute';
  assignedBarangayId: string | null;
  etaMinutes: number | null;
  utilizationPct: number;
  manifest: TruckManifestItem[];
}

export interface TruckManifestItem {
  barangayId: string;
  supplyType: SupplyType;
  fraction: number;
  weightKg: number;
  explanation: string;
}

export interface Operation {
  id: string;
  name: string;
  municipalityName: string;
  startedAt: string;
}

// adjacency list: nodeId -> neighbors
export type RoadGraph = Map<string, { neighborId: string; edgeId: string; weight: number }[]>;

// ─── Algorithm I/O Types ───────────────────────────────────────────────────

export interface PrimsInput {
  nodes: BarangayNode[];
  edges: RoadEdge[];
  rootId: string;
}

export interface PrimsResult {
  mstEdges: RoadEdge[];
  totalWeight: number;
  unreachableNodes: string[];
  explanation: string;
}

export interface VisualizerStep {
  type: string;
  label: string;
  highlightEdgeIds: string[];
  highlightNodeIds: string[];
  activeEdgeIds: string[];
  completedEdgeIds: string[];
  metadata: Record<string, unknown>;
}

export interface SupplyBundle {
  type: SupplyType;
  weightKg: number;
  volumeL: number;
  units: number;
}

export interface KnapsackInput {
  trucks: { id: string; capacityKg: number; capacityVol: number }[];
  barangays: {
    id: string;
    name: string;
    urgencyScore: number;
    distanceCost: number;
    suppliesNeeded: SupplyBundle[];
  }[];
}

export interface KnapsackResult {
  allocations: {
    truckId: string;
    manifest: TruckManifestItem[];
    utilizationPct: number;
  }[];
  unmetNeeds: { barangayId: string; supplyType: string; deficitPct: number }[];
}

export interface SchedulerInput {
  deployments: {
    id: string;
    barangayId: string;
    deadline: number; // Unix timestamp
    priority: number; // 1–5
    estimatedDurationMin: number;
  }[];
  availableTrucks: number;
}

export interface SchedulerResult {
  schedule: {
    slot: number;
    deploymentId: string;
    startTime: number;
    endTime: number;
    onTime: boolean;
    truckId: string;
  }[];
  lateDeployments: string[];
  explanation: string;
}

export interface AStarInput {
  graph: RoadGraph;
  sourceId: string;
  targetId: string;
  coordinates: Map<string, Coordinate>;
}

export interface AStarResult {
  path: string[];
  totalMinutes: number;
  totalKm: number;
  hops: {
    nodeId: string;
    nodeName: string;
    roadStatus: RoadStatus;
    cumulativeMinutes: number;
  }[];
  explanation: string;
}

export interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}
