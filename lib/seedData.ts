// lib/seedData.ts — Synthetic demo data for a fictional LGU response in Eastern Samar.
// Used to populate the app without requiring live API connections.
// All barangay names and coordinates are plausible but fictional.

import type { BarangayState, RoadState, Truck, Operation } from '@/types';

export const DEMO_OPERATION: Operation = {
  id: 'op-001',
  name: 'Operation Bagyo Carina Response',
  municipalityName: 'Borongan City, Eastern Samar',
  startedAt: new Date().toISOString(),
};

export const DEMO_BARANGAYS: BarangayState[] = [
  {
    id: 'brgy-1',
    name: 'Poblacion',
    population: 4200,
    coordinate: { lat: 11.6087, lng: 125.4317 },
    floodLevel: 'none',
    casualties: { affected: 120, displaced: 45, injured: 3, deaths: 0 },
    suppliesNeeded: ['food', 'water'],
    lastReportAt: new Date(Date.now() - 15 * 60000).toISOString(),
    urgencyScore: 42,
  },
  {
    id: 'brgy-2',
    name: 'San Roque',
    population: 2100,
    coordinate: { lat: 11.6210, lng: 125.4420 },
    floodLevel: 'knee',
    casualties: { affected: 350, displaced: 200, injured: 12, deaths: 1 },
    suppliesNeeded: ['food', 'water', 'medical'],
    lastReportAt: new Date(Date.now() - 8 * 60000).toISOString(),
    urgencyScore: 87,
  },
  {
    id: 'brgy-3',
    name: 'Santa Cruz',
    population: 1800,
    coordinate: { lat: 11.5980, lng: 125.4450 },
    floodLevel: 'chest',
    casualties: { affected: 890, displaced: 600, injured: 34, deaths: 4 },
    suppliesNeeded: ['food', 'water', 'medical', 'rescue'],
    lastReportAt: new Date(Date.now() - 3 * 60000).toISOString(),
    urgencyScore: 95,
  },
  {
    id: 'brgy-4',
    name: 'Bagong Pag-asa',
    population: 3100,
    coordinate: { lat: 11.5900, lng: 125.4180 },
    floodLevel: 'impassable',
    casualties: { affected: 1200, displaced: 900, injured: 67, deaths: 8 },
    suppliesNeeded: ['rescue', 'medical', 'water'],
    lastReportAt: new Date(Date.now() - 22 * 60000).toISOString(),
    urgencyScore: 99,
  },
  {
    id: 'brgy-5',
    name: 'Malinao',
    population: 980,
    coordinate: { lat: 11.6340, lng: 125.4150 },
    floodLevel: 'none',
    casualties: { affected: 40, displaced: 10, injured: 0, deaths: 0 },
    suppliesNeeded: ['food'],
    lastReportAt: new Date(Date.now() - 60 * 60000).toISOString(),
    urgencyScore: 18,
  },
  {
    id: 'brgy-6',
    name: 'Del Carmen',
    population: 1500,
    coordinate: { lat: 11.6150, lng: 125.4550 },
    floodLevel: 'knee',
    casualties: { affected: 230, displaced: 130, injured: 8, deaths: 0 },
    suppliesNeeded: ['food', 'water'],
    lastReportAt: new Date(Date.now() - 45 * 60000).toISOString(),
    urgencyScore: 55,
  },
];

export const DEMO_ROADS: RoadState[] = [
  {
    id: 'road-1', sourceId: 'brgy-1', targetId: 'brgy-2',
    classification: 'provincial', distanceKm: 2.1, status: 'passable',
  },
  {
    id: 'road-2', sourceId: 'brgy-1', targetId: 'brgy-5',
    classification: 'barangay', distanceKm: 3.4, status: 'damaged',
  },
  {
    id: 'road-3', sourceId: 'brgy-2', targetId: 'brgy-3',
    classification: 'national', distanceKm: 1.8, status: 'passable',
  },
  {
    id: 'road-4', sourceId: 'brgy-2', targetId: 'brgy-6',
    classification: 'barangay', distanceKm: 2.9, status: 'flooded',
  },
  {
    id: 'road-5', sourceId: 'brgy-3', targetId: 'brgy-4',
    classification: 'provincial', distanceKm: 4.2, status: 'blocked',
  },
  {
    id: 'road-6', sourceId: 'brgy-1', targetId: 'brgy-4',
    classification: 'national', distanceKm: 5.0, status: 'damaged',
  },
  {
    id: 'road-7', sourceId: 'brgy-5', targetId: 'brgy-6',
    classification: 'barangay', distanceKm: 3.1, status: 'passable',
  },
  {
    id: 'road-8', sourceId: 'brgy-3', targetId: 'brgy-6',
    classification: 'provincial', distanceKm: 2.4, status: 'passable',
  },
];

export const DEMO_TRUCKS: Truck[] = [
  {
    id: 'truck-1',
    label: 'Relief Truck Alpha',
    capacityKg: 3000,
    capacityVol: 8000,
    status: 'idle',
    assignedBarangayId: null,
    etaMinutes: null,
    utilizationPct: 0,
    manifest: [],
  },
  {
    id: 'truck-2',
    label: 'Relief Truck Bravo',
    capacityKg: 2500,
    capacityVol: 6000,
    status: 'loaded',
    assignedBarangayId: 'brgy-3',
    etaMinutes: 25,
    utilizationPct: 78,
    manifest: [],
  },
  {
    id: 'truck-3',
    label: 'Medical Van Charlie',
    capacityKg: 800,
    capacityVol: 2000,
    status: 'enroute',
    assignedBarangayId: 'brgy-4',
    etaMinutes: 12,
    utilizationPct: 95,
    manifest: [],
  },
];
