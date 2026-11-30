import { DEFAULT_UYO_STATIONS } from '../data/uyoStations';
import {
  Coordinates,
  EmergencyCategory,
  ResponderStation,
  StationCategory,
} from '../types/emergency';

const STATIONS_STORAGE_KEY = 'rescuelink_stations_v1';

export function loadStations(): ResponderStation[] {
  try {
    const raw = localStorage.getItem(STATIONS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STATIONS_STORAGE_KEY, JSON.stringify(DEFAULT_UYO_STATIONS));
      return DEFAULT_UYO_STATIONS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as ResponderStation[];
    }
    return DEFAULT_UYO_STATIONS;
  } catch {
    return DEFAULT_UYO_STATIONS;
  }
}

export function saveStations(stations: ResponderStation[]): void {
  try {
    localStorage.setItem(STATIONS_STORAGE_KEY, JSON.stringify(stations));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetStationsToDefault(): ResponderStation[] {
  saveStations(DEFAULT_UYO_STATIONS);
  return DEFAULT_UYO_STATIONS;
}

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export interface MatchedStationResult {
  station: ResponderStation;
  distanceKm: number | null;
}

export function findNearestStation(
  stations: ResponderStation[],
  category: EmergencyCategory,
  coords: Coordinates
): MatchedStationResult | null {
  if (stations.length === 0) return null;

  const targetCat: StationCategory =
    category === 'general' ? 'security' : category;
  const pool = stations.filter((s) => s.category === targetCat);
  const candidates = pool.length > 0 ? pool : stations;

  if (coords.latitude === null || coords.longitude === null) {
    return { station: candidates[0], distanceKm: null };
  }

  let best = candidates[0];
  let bestDist = calculateDistanceKm(
    coords.latitude,
    coords.longitude,
    best.latitude,
    best.longitude
  );

  for (let i = 1; i < candidates.length; i++) {
    const s = candidates[i];
    const dist = calculateDistanceKm(
      coords.latitude,
      coords.longitude,
      s.latitude,
      s.longitude
    );
    if (dist < bestDist) {
      best = s;
      bestDist = dist;
    }
  }

  return { station: best, distanceKm: bestDist };
}

export function formatAlertMessageForN8n(params: {
  emergencyType: EmergencyCategory;
  address: string;
  latitude: number | null;
  longitude: number | null;
  description: string;
  phone: string;
  stationName: string;
  stationPhone: string;
  distanceKm: number | null;
}): string {
  const typeLabel = params.emergencyType.toUpperCase();
  const lines = [
    `RESCUELINK UYO ALERT [${typeLabel}]`,
    `Location: ${params.address}`,
  ];

  if (params.latitude !== null && params.longitude !== null) {
    lines.push(
      `GPS: ${params.latitude.toFixed(5)}, ${params.longitude.toFixed(5)} (https://maps.google.com/?q=${params.latitude},${params.longitude})`
    );
  }

  if (params.stationName) {
    const distText =
      params.distanceKm !== null ? ` (${params.distanceKm} km away)` : '';
    const phoneText = params.stationPhone ? ` · Tel: ${params.stationPhone}` : '';
    lines.push(`Assigned Uyo Responder: ${params.stationName}${distText}${phoneText}`);
  }

  if (params.description) {
    lines.push(`Situation: ${params.description}`);
  }

  if (params.phone) {
    lines.push(`Reporter Callback: ${params.phone}`);
  }

  return lines.join('\n');
}
