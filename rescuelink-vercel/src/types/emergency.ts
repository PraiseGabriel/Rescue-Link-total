export type EmergencyCategory = 'medical' | 'fire' | 'security' | 'general';

export type StationCategory = 'medical' | 'fire' | 'security';

export type GPSStatus = 'locating' | 'locked' | 'denied' | 'unavailable';

export type ReportStatus = 'sent' | 'queued' | 'failed';

export type ActiveTab = 'report' | 'stations' | 'first-aid' | 'dashboard';

export interface Coordinates {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
}

export interface ResponderStation {
  id: string;
  category: StationCategory;
  name: string;
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  notes?: string;
  isCustom?: boolean;
}

export interface EmergencyPayload {
  emergency_type: EmergencyCategory;
  latitude: number | null;
  longitude: number | null;
  address: string;
  description: string;
  phone: string;
  timestamp: string;
  source: 'web_app';
  target_station_name: string;
  target_station_phone: string;
  target_station_address: string;
  target_station_category: StationCategory | '';
  distance_km: number | null;
  message: string;
}

export interface QueuedMedia {
  dataUrl: string;
  fileName: string;
  mimeType: string;
  mediaType: 'image' | 'video';
}

export interface EmergencyReport extends EmergencyPayload {
  id: string;
  status: ReportStatus;
  confirmationMessage?: string;
  hasMedia?: boolean;
  mediaType?: 'image' | 'video';
  queuedMedia?: QueuedMedia;
  lastError?: string;
}

export interface WorkflowTestResult {
  ok: boolean;
  upstream_status: number;
  latency_ms: number;
  endpoint: string;
  message: string;
  hint?: string;
  tested_at: string;
}
