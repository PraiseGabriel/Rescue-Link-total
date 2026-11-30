import {
  Coordinates,
  EmergencyCategory,
  EmergencyPayload,
  EmergencyReport,
  QueuedMedia,
  ResponderStation,
  WorkflowTestResult,
} from '../types/emergency';
import { formatAlertMessageForN8n, calculateDistanceKm } from './stationService';

// Direct n8n webhook calls (no server). Override at build time with VITE_N8N_WEBHOOK_URL / VITE_N8N_TEST_WEBHOOK_URL.
// No API keys live here: the Telegram credential stays inside n8n.
export const WEBHOOK_URL: string =
  (import.meta.env.VITE_N8N_WEBHOOK_URL as string | undefined) ||
  'https://happievibes.app.n8n.cloud/webhook/rescuelink-sos';
export const TEST_WEBHOOK_URL: string =
  (import.meta.env.VITE_N8N_TEST_WEBHOOK_URL as string | undefined) ||
  'https://happievibes.app.n8n.cloud/webhook-test/rescuelink-sos';
export const DEFAULT_CONFIRMATION_MESSAGE =
  'Your emergency report has been received and routed to the nearest Uyo response unit.';
export const DEFAULT_DESCRIPTION = 'Emergency SOS triggered via RescueLink Web App';

const STORAGE_KEY = 'rescuelink_reports_v1';
const MAX_OFFLINE_MEDIA_BYTES = 2.5 * 1024 * 1024; // 2.5 MB safe localStorage cap

export function loadReports(): EmergencyReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReports(reports: EmergencyReport[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch {
    const trimmed = reports.map((r) => ({ ...r, queuedMedia: undefined }));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore unrecoverable storage quota error
    }
  }
}

export function clearReportsStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage error
  }
}

function generateReportId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function fileToQueuedMedia(file: File): Promise<QueuedMedia | undefined> {
  if (file.size > MAX_OFFLINE_MEDIA_BYTES) {
    return undefined;
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve({
          dataUrl: reader.result,
          fileName: file.name || `evidence-${Date.now()}`,
          mimeType: file.type || 'application/octet-stream',
          mediaType: file.type.startsWith('video/') ? 'video' : 'image',
        });
      } else {
        resolve(undefined);
      }
    };
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}

function dataUrlToFile(queuedMedia: QueuedMedia): File | null {
  try {
    const [header, base64] = queuedMedia.dataUrl.split(',');
    if (!base64) return null;
    const mimeMatch = header.match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : queuedMedia.mimeType;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new File([bytes], queuedMedia.fileName, { type: mime });
  } catch {
    return null;
  }
}

function extractApiMessage(rawText: string): string {
  if (!rawText) return DEFAULT_CONFIRMATION_MESSAGE;
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    const candidate =
      parsed.message || parsed.confirmation || parsed.reply || parsed.status_message;
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  } catch {
    const trimmed = rawText.trim();
    if (trimmed.length > 0 && trimmed.length < 280 && !trimmed.startsWith('<')) {
      return trimmed;
    }
  }
  return DEFAULT_CONFIRMATION_MESSAGE;
}

export async function sendPayloadToWebhook(
  payload: EmergencyPayload,
  mediaFile?: File | null,
  useTestWebhook = false
): Promise<{ ok: boolean; confirmationMessage: string; networkError: boolean; errorDetail?: string }> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);
  const endpoint = useTestWebhook ? TEST_WEBHOOK_URL : WEBHOOK_URL;

  try {
    let response: Response;

    if (mediaFile) {
      const formData = new FormData();
      const mediaType: 'image' | 'video' = mediaFile.type.startsWith('video/') ? 'video' : 'image';
      formData.append('media', mediaFile, mediaFile.name || 'emergency-media');
      formData.append('media_type', mediaType);
      formData.append('emergency_type', payload.emergency_type);
      formData.append('latitude', payload.latitude !== null ? String(payload.latitude) : '');
      formData.append('longitude', payload.longitude !== null ? String(payload.longitude) : '');
      formData.append('address', payload.address);
      formData.append('description', payload.description);
      formData.append('phone', payload.phone);
      formData.append('timestamp', payload.timestamp);
      formData.append('source', payload.source);
      formData.append('target_station_name', payload.target_station_name);
      formData.append('target_station_phone', payload.target_station_phone);
      formData.append('target_station_address', payload.target_station_address);
      formData.append('target_station_category', payload.target_station_category);
      formData.append('distance_km', payload.distance_km !== null ? String(payload.distance_km) : '');
      formData.append('message', payload.message);

      response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
    } else {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    }

    const rawText = await response.text();
    if (!response.ok) {
      let errMsg = `Server returned HTTP ${response.status}`;
      try {
        const parsed = JSON.parse(rawText) as { error?: string };
        if (parsed.error) errMsg = parsed.error;
      } catch {
        // Keep default error message
      }
      const isUpstreamTimeout = response.status === 504 || response.status === 502;
      return {
        ok: false,
        confirmationMessage: DEFAULT_CONFIRMATION_MESSAGE,
        networkError: isUpstreamTimeout,
        errorDetail: errMsg,
      };
    }

    return {
      ok: true,
      confirmationMessage: extractApiMessage(rawText),
      networkError: false,
    };
  } catch (error) {
    const message =
      error instanceof Error && error.name === 'AbortError'
        ? 'Connection timed out while contacting dispatch API.'
        : 'Network unreachable. Queued for automatic retry.';
    return {
      ok: false,
      confirmationMessage: DEFAULT_CONFIRMATION_MESSAGE,
      networkError: true,
      errorDetail: message,
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export interface SubmitReportInput {
  emergency_type: EmergencyCategory;
  latitude: number | null;
  longitude: number | null;
  address: string;
  description: string;
  phone: string;
  mediaFile?: File | null;
  targetStation?: ResponderStation | null;
  useTestWebhook?: boolean;
}

export async function submitEmergencyReport(
  input: SubmitReportInput
): Promise<EmergencyReport> {
  const timestamp = new Date().toISOString();
  const cleanAddress = input.address.trim() || 'Uyo, Akwa Ibom State (Location Pending)';
  const cleanDescription = input.description.trim() || DEFAULT_DESCRIPTION;
  const cleanPhone = input.phone.trim();

  const station = input.targetStation || null;
  const distanceKm =
    station && input.latitude !== null && input.longitude !== null
      ? calculateDistanceKm(input.latitude, input.longitude, station.latitude, station.longitude)
      : null;

  const formattedMessage = formatAlertMessageForN8n({
    emergencyType: input.emergency_type,
    address: cleanAddress,
    latitude: input.latitude,
    longitude: input.longitude,
    description: cleanDescription,
    phone: cleanPhone,
    stationName: station?.name || '',
    stationPhone: station?.phone || '',
    distanceKm,
  });

  const payload: EmergencyPayload = {
    emergency_type: input.emergency_type,
    latitude: input.latitude,
    longitude: input.longitude,
    address: cleanAddress,
    description: cleanDescription,
    phone: cleanPhone,
    timestamp,
    source: 'web_app',
    target_station_name: station?.name || '',
    target_station_phone: station?.phone || '',
    target_station_address: station?.address || '',
    target_station_category: station?.category || '',
    distance_km: distanceKm,
    message: formattedMessage,
  };

  const mediaType: 'image' | 'video' | undefined = input.mediaFile
    ? input.mediaFile.type.startsWith('video/')
      ? 'video'
      : 'image'
    : undefined;

  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  if (!isOnline) {
    const queuedMedia = input.mediaFile ? await fileToQueuedMedia(input.mediaFile) : undefined;
    const queuedReport: EmergencyReport = {
      ...payload,
      id: generateReportId(),
      status: 'queued',
      hasMedia: Boolean(input.mediaFile),
      mediaType,
      queuedMedia,
      confirmationMessage:
        'Saved offline. Your alert is queued and will auto-send when signal returns.',
      lastError: 'Device offline at time of report',
    };

    const existing = loadReports();
    saveReports([queuedReport, ...existing]);
    return queuedReport;
  }

  const result = await sendPayloadToWebhook(
    payload,
    input.mediaFile,
    Boolean(input.useTestWebhook)
  );

  if (result.ok) {
    const sentReport: EmergencyReport = {
      ...payload,
      id: generateReportId(),
      status: 'sent',
      hasMedia: Boolean(input.mediaFile),
      mediaType,
      confirmationMessage: result.confirmationMessage,
    };
    const existing = loadReports();
    saveReports([sentReport, ...existing]);
    return sentReport;
  }

  const queuedMedia =
    result.networkError && input.mediaFile ? await fileToQueuedMedia(input.mediaFile) : undefined;

  const fallbackReport: EmergencyReport = {
    ...payload,
    id: generateReportId(),
    status: result.networkError ? 'queued' : 'failed',
    hasMedia: Boolean(input.mediaFile),
    mediaType,
    queuedMedia,
    confirmationMessage: DEFAULT_CONFIRMATION_MESSAGE,
    lastError: result.errorDetail,
  };

  const existing = loadReports();
  saveReports([fallbackReport, ...existing]);
  return fallbackReport;
}

export async function sendStationMessageToN8n(params: {
  station: ResponderStation;
  messageText: string;
  coordinates: Coordinates;
  detectedAddress: string;
  callerPhone?: string;
  useTestWebhook?: boolean;
}): Promise<EmergencyReport> {
  return submitEmergencyReport({
    emergency_type: params.station.category,
    latitude: params.coordinates.latitude,
    longitude: params.coordinates.longitude,
    address: params.detectedAddress || params.station.address,
    description: params.messageText.trim() || `Direct dispatch to ${params.station.name}`,
    phone: params.callerPhone || '',
    targetStation: params.station,
    useTestWebhook: params.useTestWebhook,
  });
}

function buildPayloadFromReport(r: EmergencyReport): EmergencyPayload {
  return {
    emergency_type: r.emergency_type,
    latitude: r.latitude,
    longitude: r.longitude,
    address: r.address,
    description: r.description,
    phone: r.phone,
    timestamp: r.timestamp,
    source: 'web_app',
    target_station_name: r.target_station_name || '',
    target_station_phone: r.target_station_phone || '',
    target_station_address: r.target_station_address || '',
    target_station_category: r.target_station_category || '',
    distance_km: r.distance_km ?? null,
    message: r.message || r.description,
  };
}

export async function retrySingleReport(
  reportId: string,
  useTestWebhook = false
): Promise<EmergencyReport[]> {
  const reports = loadReports();
  const target = reports.find((r) => r.id === reportId);
  if (!target) return reports;

  const payload = buildPayloadFromReport(target);
  const reconstructedFile = target.queuedMedia ? dataUrlToFile(target.queuedMedia) : null;
  const result = await sendPayloadToWebhook(payload, reconstructedFile, useTestWebhook);

  const updated = reports.map((r) => {
    if (r.id !== reportId) return r;
    if (result.ok) {
      return {
        ...r,
        status: 'sent' as const,
        confirmationMessage: result.confirmationMessage,
        queuedMedia: undefined,
        lastError: undefined,
      };
    }
    return {
      ...r,
      status: result.networkError ? ('queued' as const) : ('failed' as const),
      lastError: result.errorDetail,
    };
  });

  saveReports(updated);
  return updated;
}

export async function flushQueuedReports(useTestWebhook = false): Promise<{
  reports: EmergencyReport[];
  sentCount: number;
}> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { reports: loadReports(), sentCount: 0 };
  }

  let current = loadReports();
  const queued = current.filter((r) => r.status === 'queued');
  if (queued.length === 0) {
    return { reports: current, sentCount: 0 };
  }

  let sentCount = 0;

  for (const item of queued) {
    if (typeof navigator !== 'undefined' && !navigator.onLine) break;

    const payload = buildPayloadFromReport(item);
    const reconstructedFile = item.queuedMedia ? dataUrlToFile(item.queuedMedia) : null;
    const result = await sendPayloadToWebhook(payload, reconstructedFile, useTestWebhook);

    if (result.ok) {
      sentCount += 1;
      current = current.map((r) =>
        r.id === item.id
          ? {
              ...r,
              status: 'sent' as const,
              confirmationMessage: result.confirmationMessage,
              queuedMedia: undefined,
              lastError: undefined,
            }
          : r
      );
    } else if (!result.networkError) {
      current = current.map((r) =>
        r.id === item.id
          ? {
              ...r,
              status: 'failed' as const,
              lastError: result.errorDetail,
            }
          : r
      );
    }
    saveReports(current);
  }

  return { reports: current, sentCount };
}

export async function testWorkflowConnection(params?: {
  latitude?: number | null;
  longitude?: number | null;
  address?: string;
}): Promise<WorkflowTestResult> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);
  const startedAt = Date.now();
  const address = params?.address || 'Oron Road, Uyo, Akwa Ibom State';

  const samplePayload = {
    emergency_type: 'medical',
    latitude: params?.latitude ?? 5.0377,
    longitude: params?.longitude ?? 7.9128,
    address,
    description: 'RescueLink connection test from the dashboard',
    phone: '08030000000',
    timestamp: new Date().toISOString(),
    source: 'web_app',
    target_station_name: 'University of Uyo Teaching Hospital (UUTH)',
    target_station_phone: '08033597921',
    target_station_address: 'Abak Road, Uyo',
    target_station_category: 'medical',
    distance_km: 3.1,
    message: `RESCUELINK CONNECTION TEST [MEDICAL]\nLocation: ${address}`,
  };

  try {
    const response = await fetch(TEST_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(samplePayload),
      signal: controller.signal,
    });
    const rawText = await response.text();
    const message = response.ok
      ? extractApiMessage(rawText)
      : (() => {
          try {
            const parsed = JSON.parse(rawText) as { error?: string; message?: string };
            return parsed.error || parsed.message || `HTTP ${response.status}`;
          } catch {
            return `HTTP ${response.status}`;
          }
        })();

    return {
      ok: response.ok,
      upstream_status: response.status,
      latency_ms: Date.now() - startedAt,
      endpoint: TEST_WEBHOOK_URL,
      message,
      hint: response.status === 404
        ? 'In n8n, open the workflow and click "Execute workflow" (Listen for test event), then run the test again.'
        : undefined,
      tested_at: new Date().toISOString(),
    };
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'AbortError';
    return {
      ok: false,
      upstream_status: isTimeout ? 504 : 0,
      latency_ms: Date.now() - startedAt,
      endpoint: TEST_WEBHOOK_URL,
      message: isTimeout
        ? 'Connection test timed out after 12 seconds.'
        : 'Unable to reach the n8n test webhook. Check your connection or CORS settings.',
      tested_at: new Date().toISOString(),
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
