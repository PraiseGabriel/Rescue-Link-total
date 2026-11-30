import { useCallback, useEffect, useRef, useState } from 'react';
import { Building2 } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { ConfirmationScreen } from './components/ConfirmationScreen';
import { DashboardView } from './components/DashboardView';
import { FirstAidView } from './components/FirstAidView';
import { Header } from './components/Header';
import { OfflineBanner } from './components/OfflineBanner';
import { ReportView } from './components/ReportView';
import { StationsDirectory } from './components/StationsDirectory';
import { useGeolocation } from './hooks/useGeolocation';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  clearReportsStorage,
  flushQueuedReports,
  loadReports,
  retrySingleReport,
  sendStationMessageToN8n,
  submitEmergencyReport,
  SubmitReportInput,
  testWorkflowConnection,
} from './services/reportService';
import {
  loadStations,
  resetStationsToDefault,
  saveStations,
} from './services/stationService';
import {
  ActiveTab,
  EmergencyReport,
  ResponderStation,
} from './types/emergency';
import { playConfirmationTone } from './utils/sound';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('report');
  const [reports, setReports] = useState<EmergencyReport[]>(() => loadReports());
  const [stations, setStations] = useState<ResponderStation[]>(() => loadStations());
  const [submittedReport, setSubmittedReport] = useState<EmergencyReport | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [justSyncedCount, setJustSyncedCount] = useState(0);
  const [silentMode, setSilentMode] = useState(false);
  const [useTestWebhook, setUseTestWebhook] = useState(false);

  const isOnline = useOnlineStatus();
  const {
    gpsStatus,
    coordinates,
    detectedAddress,
    isGeocoding,
    errorMessage: locationError,
    retryLocation,
  } = useGeolocation();

  const syncingLockRef = useRef(false);

  const handleSyncQueued = useCallback(async () => {
    if (syncingLockRef.current || !navigator.onLine) return;
    const currentQueued = loadReports().filter((r) => r.status === 'queued');
    if (currentQueued.length === 0) return;

    syncingLockRef.current = true;
    setIsSyncing(true);
    try {
      const { reports: updated, sentCount } = await flushQueuedReports(useTestWebhook);
      setReports(updated);
      if (sentCount > 0) {
        setJustSyncedCount(sentCount);
        window.setTimeout(() => setJustSyncedCount(0), 5000);
      }
    } finally {
      setIsSyncing(false);
      syncingLockRef.current = false;
    }
  }, [useTestWebhook]);

  useEffect(() => {
    if (isOnline) {
      void handleSyncQueued();
    }
  }, [isOnline, handleSyncQueued]);

  const handleSubmitSOS = async (input: SubmitReportInput) => {
    setIsSubmitting(true);
    try {
      const report = await submitEmergencyReport({
        ...input,
        useTestWebhook,
      });
      setReports(loadReports());
      setSubmittedReport(report);
      playConfirmationTone(silentMode);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendStationMessage = async (
    station: ResponderStation,
    messageText: string,
    callerPhone: string
  ): Promise<EmergencyReport> => {
    const report = await sendStationMessageToN8n({
      station,
      messageText,
      coordinates,
      detectedAddress,
      callerPhone,
      useTestWebhook,
    });
    setReports(loadReports());
    playConfirmationTone(silentMode);
    return report;
  };

  const handleAddStation = (newStation: Omit<ResponderStation, 'id'>) => {
    const created: ResponderStation = {
      ...newStation,
      id: `uyo-custom-${Date.now()}`,
    };
    const updated = [created, ...stations];
    setStations(updated);
    saveStations(updated);
  };

  const handleUpdateStation = (updatedStation: ResponderStation) => {
    const updated = stations.map((s) =>
      s.id === updatedStation.id ? updatedStation : s
    );
    setStations(updated);
    saveStations(updated);
  };

  const handleDeleteStation = (id: string) => {
    const updated = stations.filter((s) => s.id !== id);
    setStations(updated);
    saveStations(updated);
  };

  const handleResetStations = () => {
    const defaults = resetStationsToDefault();
    setStations(defaults);
  };

  const handleRetryReport = async (id: string) => {
    const updated = await retrySingleReport(id, useTestWebhook);
    setReports(updated);
  };

  const handleRunWorkflowTest = async () => {
    return testWorkflowConnection({
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      address: detectedAddress,
    });
  };

  const handleClearHistory = () => {
    clearReportsStorage();
    setReports([]);
  };

  const queuedCount = reports.filter((r) => r.status === 'queued').length;

  return (
    <div
      className={`relative flex min-h-dvh flex-col bg-[#0f172a] text-slate-50 transition-[filter] duration-200 ${
        silentMode ? 'brightness-[0.48] contrast-95' : ''
      }`}
    >
      {silentMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-black/30"
        />
      )}

      <Header gpsStatus={gpsStatus} onRetryLocation={retryLocation} />

      <OfflineBanner
        isOnline={isOnline}
        queuedCount={queuedCount}
        isSyncing={isSyncing}
        justSyncedCount={justSyncedCount}
        onOpenStations={() => setActiveTab('stations')}
      />

      <main className="flex-1 pb-24">
        {activeTab === 'report' &&
          (submittedReport ? (
            <ConfirmationScreen
              report={submittedReport}
              silentMode={silentMode}
              onReset={() => setSubmittedReport(null)}
              onOpenStations={() => setActiveTab('stations')}
            />
          ) : (
            <>
              <ReportView
                gpsStatus={gpsStatus}
                coordinates={coordinates}
                detectedAddress={detectedAddress}
                isGeocoding={isGeocoding}
                locationError={locationError}
                onRetryLocation={retryLocation}
                isSubmitting={isSubmitting}
                silentMode={silentMode}
                onToggleSilentMode={() => setSilentMode((prev) => !prev)}
                stations={stations}
                onOpenStations={() => setActiveTab('stations')}
                onSubmit={handleSubmitSOS}
              />
              <div className="mx-auto mt-1 max-w-5xl px-4 lg:hidden">
                <button
                  type="button"
                  onClick={() => setActiveTab('stations')}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2.5 text-xs font-bold text-slate-200 transition-colors hover:bg-slate-800"
                >
                  <Building2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span>Direct Uyo Hospitals, Police &amp; Fire Numbers</span>
                </button>
              </div>
            </>
          ))}

        {activeTab === 'stations' && (
          <StationsDirectory
            stations={stations}
            coordinates={coordinates}
            detectedAddress={detectedAddress}
            onAddStation={handleAddStation}
            onUpdateStation={handleUpdateStation}
            onDeleteStation={handleDeleteStation}
            onResetDefaults={handleResetStations}
            onSendStationMessage={handleSendStationMessage}
          />
        )}

        {activeTab === 'first-aid' && (
          <FirstAidView onOpenStations={() => setActiveTab('stations')} />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            reports={reports}
            isOnline={isOnline}
            isSyncing={isSyncing}
            useTestWebhook={useTestWebhook}
            onToggleTestWebhook={() => setUseTestWebhook((prev) => !prev)}
            onRunWorkflowTest={handleRunWorkflowTest}
            onRetryReport={handleRetryReport}
            onSyncAllQueued={handleSyncQueued}
            onClearHistory={handleClearHistory}
            onGoToReport={() => {
              setSubmittedReport(null);
              setActiveTab('report');
            }}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChangeTab={(tab) => setActiveTab(tab)}
        queuedCount={queuedCount}
      />
    </div>
  );
}
