import React from 'react';
import { GPSStatus } from '../types/emergency';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  gpsStatus: GPSStatus;
  onRetryLocation: () => void;
}

export const Header: React.FC<HeaderProps> = ({ gpsStatus, onRetryLocation }) => {
  const renderGPSButton = () => {
    if (gpsStatus === 'locked') {
      return (
        <button
          type="button"
          onClick={onRetryLocation}
          title="GPS locked — tap to refresh location"
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-300 whitespace-nowrap transition-colors hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 active:scale-[0.98]"
        >
          <span aria-hidden="true">📍</span>
          <span>GPS Locked</span>
        </button>
      );
    }

    if (gpsStatus === 'locating') {
      return (
        <button
          type="button"
          onClick={onRetryLocation}
          title="Fetching GPS coordinates"
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-300 whitespace-nowrap transition-colors hover:bg-amber-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
          <span aria-hidden="true">⏳</span>
          <span>Locating...</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={onRetryLocation}
        className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border border-red-500/60 bg-red-600/25 px-3 py-1.5 text-xs font-bold text-red-200 whitespace-nowrap transition-colors hover:bg-red-600/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 active:scale-[0.98]"
      >
        <span aria-hidden="true">⚠️</span>
        <span>Enable Location</span>
      </button>
    );
  };

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-800/90 bg-[#0f172a]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-600 shadow-sm shadow-red-900/40"
            aria-hidden="true"
          >
            <svg className="h-4.5 w-4.5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <rect x="10" y="3" width="4" height="18" rx="1.5" />
              <rect x="3" y="10" width="18" height="4" rx="1.5" />
            </svg>
          </div>
          <span className="text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
            RescueLink
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          {renderGPSButton()}
        </div>
      </div>
    </header>
  );
};
