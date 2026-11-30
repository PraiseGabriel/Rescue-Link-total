import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  RefreshCw,
  MapPin,
  ShieldAlert,
  Activity,
  Zap,
} from 'lucide-react';
import {
  EmergencyCategory,
  EmergencyReport,
  ReportStatus,
  WorkflowTestResult,
} from '../types/emergency';

interface DashboardViewProps {
  reports: EmergencyReport[];
  isOnline: boolean;
  isSyncing: boolean;
  useTestWebhook: boolean;
  onToggleTestWebhook: () => void;
  onRunWorkflowTest: () => Promise<WorkflowTestResult>;
  onRetryReport: (id: string) => Promise<void>;
  onSyncAllQueued: () => Promise<void>;
  onClearHistory: () => void;
  onGoToReport: () => void;
}

const CATEGORY_META: Record<EmergencyCategory, { emoji: string; label: string }> = {
  medical: { emoji: '🚑', label: 'Medical' },
  fire: { emoji: '🔥', label: 'Fire' },
  security: { emoji: '🚓', label: 'Security' },
  general: { emoji: '🚨', label: 'General SOS' },
};

const STATUS_META: Record<
  ReportStatus,
  { label: string; badgeClass: string; icon: React.FC<{ className?: string }> }
> = {
  sent: {
    label: 'Sent',
    badgeClass: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
    icon: CheckCircle2,
  },
  queued: {
    label: 'Queued',
    badgeClass: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
    icon: Clock,
  },
  failed: {
    label: 'Failed',
    badgeClass: 'border-red-500/40 bg-red-500/15 text-red-300',
    icon: AlertCircle,
  },
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  reports,
  isOnline,
  isSyncing,
  useTestWebhook,
  onToggleTestWebhook,
  onRunWorkflowTest,
  onRetryReport,
  onSyncAllQueued,
  onClearHistory,
  onGoToReport,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | ReportStatus>('all');
  const [isTestingWorkflow, setIsTestingWorkflow] = useState(false);
  const [testResult, setTestResult] = useState<WorkflowTestResult | null>(null);

  const sentCount = reports.filter((r) => r.status === 'sent').length;
  const queuedCount = reports.filter((r) => r.status === 'queued').length;
  const failedCount = reports.filter((r) => r.status === 'failed').length;

  const filteredReports =
    filter === 'all' ? reports : reports.filter((r) => r.status === filter);

  const handleRetry = async (id: string) => {
    setRetryingId(id);
    try {
      await onRetryReport(id);
    } finally {
      setRetryingId(null);
    }
  };

  const handleRunTest = async () => {
    setIsTestingWorkflow(true);
    try {
      const result = await onRunWorkflowTest();
      setTestResult(result);
    } finally {
      setIsTestingWorkflow(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Response Dashboard
          </h1>
          <p className="mt-0.5 text-xs font-medium text-slate-400 sm:text-sm">
            Reports saved locally on this device.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {queuedCount > 0 && isOnline && (
            <button
              type="button"
              onClick={() => void onSyncAllQueued()}
              disabled={isSyncing}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/20 px-3.5 py-2 text-xs font-bold text-sky-200 transition-colors hover:bg-sky-500/30 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Sync Queued ({queuedCount})</span>
            </button>
          )}

          {reports.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 transition-colors hover:bg-slate-700"
            >
              <Trash2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}

          {reports.length > 0 && confirmClear && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="min-h-[44px] rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3">
          <div className="text-[11px] font-semibold text-slate-400">Total</div>
          <div className="mt-1 text-xl font-extrabold tabular-nums text-white">
            {reports.length}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3">
          <div className="text-[11px] font-semibold text-emerald-400">Sent</div>
          <div className="mt-1 text-xl font-extrabold tabular-nums text-white">
            {sentCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3">
          <div className="text-[11px] font-semibold text-amber-400">Queued</div>
          <div className="mt-1 text-xl font-extrabold tabular-nums text-white">
            {queuedCount}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3">
          <div className="text-[11px] font-semibold text-red-400">Failed</div>
          <div className="mt-1 text-xl font-extrabold tabular-nums text-white">
            {failedCount}
          </div>
        </div>
      </div>

      {/* Workflow Connection Test (n8n Test URL) */}
      <section
        aria-label="Workflow Connection Test"
        className="mt-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <h2 className="text-sm font-extrabold text-white">
                Workflow Connection Test
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Click <span className="font-semibold text-slate-200">Execute workflow</span> in
              n8n first, then test the{' '}
              <span className="font-mono text-[11px] text-sky-300">webhook-test/rescuelink-sos</span>{' '}
              directly from this app.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleRunTest()}
            disabled={!isOnline || isTestingWorkflow}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Zap
              className={`h-3.5 w-3.5 ${isTestingWorkflow ? 'animate-pulse' : ''}`}
              aria-hidden="true"
            />
            <span>{isTestingWorkflow ? 'Testing...' : 'Run Connection Test'}</span>
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-200">
              Route Live SOS &amp; Quick Messages to Test URL
            </p>
            <p className="text-[11px] text-slate-400">
              {useTestWebhook
                ? 'Active: sends to webhook-test/rescuelink (?mode=test)'
                : 'Standard: sends to production webhook/rescuelink-report'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={useTestWebhook}
            aria-label="Route live SOS and Quick Messages to n8n Test URL"
            onClick={onToggleTestWebhook}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
              useTestWebhook
                ? 'border-sky-400 bg-sky-500'
                : 'border-slate-700 bg-slate-800'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                useTestWebhook ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {testResult && (
          <div
            className={`mt-3 rounded-xl border p-3 text-xs ${
              testResult.ok
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-100'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-extrabold">
                <span>
                  {testResult.ok
                    ? `Connected · HTTP ${testResult.upstream_status}`
                    : `HTTP ${testResult.upstream_status || 'ERR'}`}
                </span>
                <span className="rounded-md bg-slate-950/60 px-2 py-0.5 font-mono text-[11px] tabular-nums">
                  {testResult.latency_ms} ms
                </span>
              </div>
              <span className="text-[11px] tabular-nums opacity-80">
                {new Date(testResult.tested_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </span>
            </div>
            <p className="mt-1.5 leading-snug">{testResult.message}</p>
            {testResult.hint && (
              <p className="mt-1.5 rounded-lg bg-slate-950/60 px-2.5 py-1.5 text-[11px] text-amber-200">
                n8n hint: {testResult.hint}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Filter Tabs */}
      {reports.length > 0 && (
        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 p-1">
          {(['all', 'sent', 'queued', 'failed'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`min-h-[40px] flex-1 rounded-lg px-3 py-1.5 text-xs font-bold capitalize whitespace-nowrap transition-colors ${
                filter === status
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      )}

      {/* Report List or Empty State */}
      {filteredReports.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/60 px-6 py-12 text-center">
          <ShieldAlert className="h-10 w-10 text-slate-500" aria-hidden="true" />
          <h2 className="mt-3 text-base font-bold text-white">
            {reports.length === 0
              ? 'No emergency reports sent yet'
              : `No ${filter} reports found`}
          </h2>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
            Any SOS alerts you send—online or queued offline—will appear here with their delivery status.
          </p>
          {reports.length === 0 && (
            <button
              type="button"
              onClick={onGoToReport}
              className="mt-4 min-h-[48px] rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-700"
            >
              Go to SOS Screen
            </button>
          )}
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredReports.map((item) => {
            const cat = CATEGORY_META[item.emergency_type] || CATEGORY_META.general;
            const status = STATUS_META[item.status];
            const StatusIcon = status.icon;
            const formattedTime = new Date(item.timestamp).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg leading-none" aria-hidden="true">
                        {cat.emoji}
                      </span>
                      <h2 className="text-sm font-extrabold text-white">
                        {cat.label}
                      </h2>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${status.badgeClass}`}
                    >
                      <StatusIcon className="h-3 w-3" aria-hidden="true" />
                      <span>{status.label}</span>
                    </span>
                  </div>

                  <div className="mt-3 flex items-start gap-2 text-xs text-slate-200">
                    <MapPin
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold leading-snug">{item.address}</p>
                      {item.latitude !== null && item.longitude !== null && (
                        <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-400">
                          {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
                        </p>
                      )}
                    </div>
                  </div>

                  {item.target_station_name && (
                    <p className="mt-2 text-xs font-semibold text-emerald-300">
                      Routed to: {item.target_station_name}
                      {item.target_station_phone ? ` (${item.target_station_phone})` : ''}
                    </p>
                  )}

                  {item.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                  <span className="text-[11px] font-medium tabular-nums text-slate-400">
                    {formattedTime}
                    {item.hasMedia ? ` · ${item.mediaType === 'video' ? 'Video' : 'Photo'} attached` : ''}
                  </span>

                  {(item.status === 'queued' || item.status === 'failed') && (
                    <button
                      type="button"
                      disabled={!isOnline || retryingId === item.id}
                      onClick={() => void handleRetry(item.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`h-3 w-3 ${
                          retryingId === item.id ? 'animate-spin' : ''
                        }`}
                        aria-hidden="true"
                      />
                      <span>{retryingId === item.id ? 'Sending...' : 'Retry'}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
