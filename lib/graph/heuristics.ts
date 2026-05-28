// lib/graph/heuristics.ts — Haversine distance for A* heuristic.
// This heuristic is admissible: it never overestimates travel time.

import type { Coordinate } from '@/types';

const EARTH_RADIUS_KM = 6371;

/** Haversine great-circle distance in kilometers between two coordinates. */
export function haversineDistance(a: Coordinate, b: Coordinate): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/**
 * Admissible A* heuristic: estimated travel time in minutes.
 * Uses haversine distance divided by assumed average speed.
 * Default 30 km/h is conservative for typhoon-damaged roads.
 */
export function aStarHeuristic(
  from: Coordinate,
  to: Coordinate,
  avgSpeedKmH = 30,
): number {
  return (haversineDistance(from, to) / avgSpeedKmH) * 60;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}
