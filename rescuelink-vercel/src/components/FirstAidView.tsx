import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Building2 } from 'lucide-react';
import { FIRST_AID_GUIDES } from '../data/firstAidData';

type FirstAidCategory = 'medical' | 'fire' | 'security';

interface FirstAidViewProps {
  onOpenStations: () => void;
}

const TABS: Array<{ id: FirstAidCategory; emoji: string; label: string }> = [
  { id: 'medical', emoji: '🚑', label: 'Medical' },
  { id: 'fire', emoji: '🔥', label: 'Fire' },
  { id: 'security', emoji: '🚓', label: 'Security' },
];

export const FirstAidView: React.FC<FirstAidViewProps> = ({ onOpenStations }) => {
  const [category, setCategory] = useState<FirstAidCategory>('medical');

  const guides = FIRST_AID_GUIDES.filter((g) => g.category === category);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-4 sm:py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Offline First Aid &amp; Safety Guide
          </h1>
          <p className="mt-0.5 text-xs font-medium text-slate-400 sm:text-sm">
            Available 100% offline — follow clear steps while waiting for Uyo responders.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenStations}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-700 active:scale-[0.98]"
        >
          <Building2 className="h-4 w-4" aria-hidden="true" />
          <span>Uyo Hospitals &amp; Stations</span>
        </button>
      </div>

      {/* Category Switcher */}
      <div
        role="tablist"
        aria-label="First Aid Situations"
        className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-slate-800 bg-slate-900 p-1.5"
      >
        {TABS.map((tab) => {
          const isActive = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setCategory(tab.id)}
              className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-slate-800 text-white shadow-sm ring-1 ring-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span aria-hidden="true">{tab.emoji}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Guide Cards */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {guides.map((guide) => (
          <article
            key={guide.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-extrabold text-white sm:text-lg">
                  {guide.title}
                </h2>
              </div>
              <p className="mt-0.5 text-xs font-semibold text-red-400">
                {guide.urgency}
              </p>

              <ol className="mt-3.5 space-y-2.5">
                {guide.steps.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm leading-relaxed text-slate-200"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold tabular-nums text-slate-200 ring-1 ring-slate-700">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-semibold leading-relaxed text-amber-200">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                aria-hidden="true"
              />
              <span>{guide.warning}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
        <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
        <span>Stored locally on your device for offline emergencies in Uyo &amp; Akwa Ibom.</span>
      </div>
    </div>
  );
};
