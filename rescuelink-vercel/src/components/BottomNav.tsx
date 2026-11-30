import React from 'react';
import { ShieldAlert, Building2, HeartPulse, ClipboardList } from 'lucide-react';
import { ActiveTab } from '../types/emergency';

interface BottomNavProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  queuedCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  queuedCount,
}) => {
  const tabs: Array<{
    id: ActiveTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'report', label: 'Report', icon: ShieldAlert },
    { id: 'stations', label: 'Stations', icon: Building2 },
    { id: 'first-aid', label: 'First Aid', icon: HeartPulse },
    { id: 'dashboard', label: 'Dashboard', icon: ClipboardList },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-[#0f172a]/95 backdrop-blur-md pb-safe"
    >
      <div className="mx-auto grid h-16 max-w-5xl grid-cols-4 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-1 px-1.5 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-0.5 w-10 rounded-full bg-red-500"
                />
              )}
              <div className="relative">
                <Icon
                  className={`h-5 w-5 ${
                    isActive
                      ? tab.id === 'report'
                        ? 'text-red-500'
                        : 'text-white'
                      : 'text-slate-400'
                  }`}
                />
                {tab.id === 'dashboard' && queuedCount > 0 && (
                  <span
                    aria-label={`${queuedCount} queued reports`}
                    className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold tabular-nums text-slate-950"
                  >
                    {queuedCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap shrink-0">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
