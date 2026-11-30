import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  PhoneCall,
  RotateCcw,
  MapPin,
  ShieldAlert,
  HeartPulse,
  AlertTriangle,
  VolumeX,
  Building2,
} from 'lucide-react';
import { EmergencyCategory, EmergencyReport } from '../types/emergency';
import { DEFAULT_CONFIRMATION_MESSAGE } from '../services/reportService';
import { matchFirstAidForReport } from '../data/firstAidData';

interface ConfirmationScreenProps {
  report: EmergencyReport;
  silentMode: boolean;
  onReset: () => void;
  onOpenStations: () => void;
}

const CATEGORY_LABELS: Record<EmergencyCategory, string> = {
  medical: '🚑 Medical (Hospital / Ambulance)',
  fire: '🔥 Fire (Fire Service)',
  security: '🚓 Security (Police / Threat)',
  general: '🚨 General Emergency SOS',
};

export const ConfirmationScreen: React.FC<ConfirmationScreenProps> = ({
  report,
  silentMode,
  onReset,
  onOpenStations,
}) => {
  const isQueued = report.status === 'queued';
  const formattedTime = new Date(report.timestamp).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const displayMessage =
    report.confirmationMessage || DEFAULT_CONFIRMATION_MESSAGE;

  const contextualGuidance = useMemo(
    () =>
      matchFirstAidForReport(
        report.emergency_type,
        report.description,
        silentMode
      ),
    [report.emergency_type, report.description, silentMode]
  );

  const [activeGuideId, setActiveGuideId] = useState<string>(
    contextualGuidance.recommendedGuide.id
  );

  const activeGuide =
    contextualGuidance.categoryGuides.find((g) => g.id === activeGuideId) ||
    contextualGuidance.recommendedGuide;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-5 sm:py-8">
      <div
        className={`overflow-hidden rounded-3xl border shadow-2xl ${
          silentMode
            ? 'border-emerald-800/60 bg-slate-900 text-slate-100'
            : 'border-emerald-500/30 bg-white text-slate-900'
        }`}
      >
        {/* Reassuring Green Header (dimmed in Silent Mode) */}
        <div
          className={`px-6 py-6 text-white ${
            silentMode
              ? 'border-b border-emerald-800/50 bg-emerald-950/80'
              : isQueued
                ? 'bg-emerald-700'
                : 'bg-emerald-600'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                {isQueued ? (
                  <Clock className="h-7 w-7 text-white" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-7 w-7 text-white" aria-hidden="true" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold tracking-wide text-emerald-200">
                  {isQueued ? 'QUEUED FOR AUTO-DISPATCH' : 'RESCUELINK CONFIRMATION'}
                </p>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  {isQueued ? 'Alert Saved Offline' : 'Alert Dispatched'}
                </h1>
              </div>
            </div>

            {silentMode && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/40 bg-sky-950/80 px-2.5 py-1 text-[11px] font-bold text-sky-200">
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Silent</span>
              </span>
            )}
          </div>

          <p className="mt-4 text-sm font-medium leading-relaxed text-emerald-50 sm:text-base">
            {displayMessage}
          </p>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {/* Situation-Matched First Aid / Safety Treatment + Wait Instruction */}
          <section
            aria-label={contextualGuidance.sectionTitle}
            className={`rounded-2xl border p-4 sm:p-5 ${
              silentMode
                ? 'border-slate-700 bg-slate-950/70'
                : 'border-emerald-200 bg-emerald-50/70'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  silentMode
                    ? 'bg-emerald-900/60 text-emerald-300'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                <HeartPulse className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  className={`text-base font-extrabold ${
                    silentMode ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {contextualGuidance.sectionTitle} — Please Wait Safely
                </h2>
                <p
                  className={`mt-1 text-xs font-medium leading-relaxed sm:text-sm ${
                    silentMode ? 'text-slate-300' : 'text-slate-700'
                  }`}
                >
                  {contextualGuidance.waitMessage}
                </p>
              </div>
            </div>

            {contextualGuidance.categoryGuides.length > 1 && (
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {contextualGuidance.categoryGuides.map((guide) => {
                  const isCurrent = guide.id === activeGuide.id;
                  const shortTitle = guide.title.split('(')[0].trim();
                  return (
                    <button
                      key={guide.id}
                      type="button"
                      onClick={() => setActiveGuideId(guide.id)}
                      className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                        isCurrent
                          ? silentMode
                            ? 'border-emerald-500 bg-emerald-900/60 text-emerald-100'
                            : 'border-emerald-600 bg-emerald-600 text-white'
                          : silentMode
                            ? 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                            : 'border-emerald-200 bg-white text-slate-700 hover:bg-emerald-100/70'
                      }`}
                    >
                      {shortTitle}
                    </button>
                  );
                })}
              </div>
            )}

            <div
              className={`mt-4 rounded-xl border p-4 ${
                silentMode
                  ? 'border-slate-800 bg-slate-900/90'
                  : 'border-emerald-200 bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3
                  className={`text-sm font-extrabold sm:text-base ${
                    silentMode ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {activeGuide.title}
                </h3>
                <span
                  className={`text-xs font-bold whitespace-nowrap ${
                    silentMode ? 'text-amber-300' : 'text-red-600'
                  }`}
                >
                  {activeGuide.urgency}
                </span>
              </div>

              <ol className="mt-3 space-y-2.5">
                {activeGuide.steps.map((step, idx) => (
                  <li
                    key={idx}
                    className={`flex items-start gap-2.5 text-xs leading-relaxed sm:text-sm ${
                      silentMode ? 'text-slate-200' : 'text-slate-800'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                        silentMode
                          ? 'bg-slate-800 text-emerald-300'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div
                className={`mt-3.5 flex items-start gap-2 rounded-xl border p-2.5 text-xs font-semibold ${
                  silentMode
                    ? 'border-amber-500/30 bg-amber-950/40 text-amber-200'
                    : 'border-amber-300 bg-amber-50 text-amber-900'
                }`}
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
                  aria-hidden="true"
                />
                <span>{activeGuide.warning}</span>
              </div>
            </div>
          </section>

          {/* Summary of Sent Details */}
          <div
            className={`rounded-2xl border p-4 ${
              silentMode
                ? 'border-slate-800 bg-slate-950/60'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            <h2
              className={`text-xs font-bold uppercase tracking-wider ${
                silentMode ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Report Summary
            </h2>

            <dl className="mt-3 space-y-3 text-sm">
              <div
                className={`flex items-start justify-between gap-4 border-b pb-2.5 ${
                  silentMode ? 'border-slate-800' : 'border-slate-200/80'
                }`}
              >
                <dt
                  className={`flex shrink-0 items-center gap-1.5 font-semibold ${
                    silentMode ? 'text-slate-400' : 'text-slate-600'
                  }`}
                >
                  <ShieldAlert className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                  <span>Category</span>
                </dt>
                <dd
                  className={`text-right font-bold ${
                    silentMode ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {CATEGORY_LABELS[report.emergency_type]}
                </dd>
              </div>

              {report.target_station_name && (
                <div
                  className={`flex items-start justify-between gap-4 border-b pb-2.5 ${
                    silentMode ? 'border-slate-800' : 'border-slate-200/80'
                  }`}
                >
                  <dt
                    className={`flex shrink-0 items-center gap-1.5 font-semibold ${
                      silentMode ? 'text-slate-400' : 'text-slate-600'
                    }`}
                  >
                    <Building2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                    <span>Uyo Responder</span>
                  </dt>
                  <dd className="text-right">
                    <div
                      className={`font-bold ${
                        silentMode ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {report.target_station_name}
                    </div>
                    <div
                      className={`mt-0.5 text-xs ${
                        silentMode ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {report.target_station_address}
                      {report.distance_km !== null ? ` · ${report.distance_km} km` : ''}
                    </div>
                  </dd>
                </div>
              )}

              <div
                className={`flex items-start justify-between gap-4 border-b pb-2.5 ${
                  silentMode ? 'border-slate-800' : 'border-slate-200/80'
                }`}
              >
                <dt
                  className={`flex shrink-0 items-center gap-1.5 font-semibold ${
                    silentMode ? 'text-slate-400' : 'text-slate-600'
                  }`}
                >
                  <MapPin className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                  <span>Location</span>
                </dt>
                <dd className="text-right">
                  <div
                    className={`font-bold ${
                      silentMode ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {report.address}
                  </div>
                  {report.latitude !== null && report.longitude !== null && (
                    <div
                      className={`mt-0.5 font-mono text-xs tabular-nums ${
                        silentMode ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
                    </div>
                  )}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4">
                <dt
                  className={`flex shrink-0 items-center gap-1.5 font-semibold ${
                    silentMode ? 'text-slate-400' : 'text-slate-600'
                  }`}
                >
                  <Clock className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                  <span>Timestamp</span>
                </dt>
                <dd
                  className={`text-right font-semibold tabular-nums ${
                    silentMode ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {formattedTime}
                </dd>
              </div>
            </dl>
          </div>

          {report.status === 'failed' && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-semibold text-amber-900">
              Dispatch relay returned a temporary error ({report.lastError}). You can retry from the Dashboard or call the station directly below.
            </div>
          )}

          {/* Direct Local GSM Voice Backup Action (No non-working 112) */}
          <div className="space-y-3 pt-1">
            {report.target_station_phone ? (
              <a
                href={`tel:${report.target_station_phone.replace(/\s+/g, '')}`}
                className={`flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-base font-extrabold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.985] ${
                  silentMode
                    ? 'border border-emerald-700 bg-emerald-900/80 hover:bg-emerald-900 focus-visible:outline-emerald-400'
                    : 'bg-emerald-600 shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 focus-visible:outline-emerald-700'
                }`}
              >
                <PhoneCall className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  Call {report.target_station_name} ({report.target_station_phone})
                </span>
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenStations}
                className={`flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-base font-extrabold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.985] ${
                  silentMode
                    ? 'border border-emerald-700 bg-emerald-900/80 hover:bg-emerald-900 focus-visible:outline-emerald-400'
                    : 'bg-emerald-600 shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 focus-visible:outline-emerald-700'
                }`}
              >
                <Building2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Call a Uyo Hospital / Station (Directory)</span>
              </button>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={onOpenStations}
                className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition-colors ${
                  silentMode
                    ? 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <Building2 className="h-4 w-4" aria-hidden="true" />
                <span>All Uyo Stations</span>
              </button>

              <button
                type="button"
                onClick={onReset}
                className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition-colors ${
                  silentMode
                    ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                }`}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Send Another Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
