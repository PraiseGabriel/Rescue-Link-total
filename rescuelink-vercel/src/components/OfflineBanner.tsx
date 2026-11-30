import React from 'react';
import { WifiOff, RefreshCw, CheckCircle2 } from 'lucide-react';

interface OfflineBannerProps {
  isOnline: boolean;
  queuedCount: number;
  isSyncing: boolean;
  justSyncedCount: number;
  onOpenStations: () => void;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  isOnline,
  queuedCount,
  isSyncing,
  justSyncedCount,
  onOpenStations,
}) => {
  if (!isOnline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border-b border-amber-500/30 bg-amber-500/15 px-4 py-2.5 text-amber-100"
      >
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 text-xs font-semibold sm:text-sm">
          <WifiOff className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <span>
            You are offline. Alerts will queue locally and auto-send when signal returns.{' '}
            <button
              type="button"
              onClick={onOpenStations}
              className="font-bold text-white underline decoration-amber-300 underline-offset-2"
            >
              Open Uyo Stations
            </button>{' '}
            to dial a local GSM line directly.
          </span>
        </div>
      </div>
    );
  }

  if (isSyncing && queuedCount > 0) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border-b border-sky-500/30 bg-sky-500/15 px-4 py-2 text-sky-100"
      >
        <div className="mx-auto flex max-w-5xl items-center gap-2 text-xs font-semibold">
          <RefreshCw className="h-4 w-4 shrink-0 animate-spin text-sky-400" aria-hidden="true" />
          <span>
            Connection restored — sending {queuedCount} queued{' '}
            {queuedCount === 1 ? 'report' : 'reports'}...
          </span>
        </div>
      </div>
    );
  }

  if (justSyncedCount > 0) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="border-b border-emerald-500/30 bg-emerald-500/15 px-4 py-2 text-emerald-100"
      >
        <div className="mx-auto flex max-w-5xl items-center gap-2 text-xs font-semibold">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>
            Synced {justSyncedCount} queued {justSyncedCount === 1 ? 'alert' : 'alerts'} to responders.
          </span>
        </div>
      </div>
    );
  }

  return null;
};
