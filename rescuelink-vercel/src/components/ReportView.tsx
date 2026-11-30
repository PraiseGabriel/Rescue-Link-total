import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Camera,
  X,
  PhoneCall,
  MapPin,
  Loader2,
  Check,
  Navigation,
  VolumeX,
  Volume2,
  Building2,
} from 'lucide-react';
import {
  Coordinates,
  EmergencyCategory,
  GPSStatus,
  ResponderStation,
} from '../types/emergency';
import { SubmitReportInput } from '../services/reportService';
import { findNearestStation } from '../services/stationService';
import { playTapFeedback } from '../utils/sound';

interface ReportViewProps {
  gpsStatus: GPSStatus;
  coordinates: Coordinates;
  detectedAddress: string;
  isGeocoding: boolean;
  locationError: string | null;
  onRetryLocation: () => void;
  isSubmitting: boolean;
  silentMode: boolean;
  onToggleSilentMode: () => void;
  stations: ResponderStation[];
  onOpenStations: () => void;
  onSubmit: (input: SubmitReportInput) => Promise<void>;
}

const CATEGORIES: Array<{
  id: Exclude<EmergencyCategory, 'general'>;
  emoji: string;
  label: string;
  sublabel: string;
  activeClass: string;
  badgeClass: string;
}> = [
  {
    id: 'medical',
    emoji: '🚑',
    label: 'Medical',
    sublabel: 'Hospital / Ambulance',
    activeClass:
      'border-rose-400 bg-rose-600/25 text-white ring-2 ring-rose-500/60',
    badgeClass: 'bg-rose-500 text-white',
  },
  {
    id: 'fire',
    emoji: '🔥',
    label: 'Fire',
    sublabel: 'Fire Service',
    activeClass:
      'border-orange-400 bg-orange-600/25 text-white ring-2 ring-orange-500/60',
    badgeClass: 'bg-orange-500 text-white',
  },
  {
    id: 'security',
    emoji: '🚓',
    label: 'Security',
    sublabel: 'Police / Threat',
    activeClass:
      'border-sky-400 bg-sky-600/25 text-white ring-2 ring-sky-500/60',
    badgeClass: 'bg-sky-500 text-white',
  },
];

export const ReportView: React.FC<ReportViewProps> = ({
  gpsStatus,
  coordinates,
  detectedAddress,
  isGeocoding,
  locationError,
  onRetryLocation,
  isSubmitting,
  silentMode,
  onToggleSilentMode,
  stations,
  onOpenStations,
  onSubmit,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<EmergencyCategory>('general');
  const [manualStationId, setManualStationId] = useState<string>('');
  const [landmark, setLandmark] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState<string | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (mediaPreviewUrl) {
        URL.revokeObjectURL(mediaPreviewUrl);
      }
    };
  }, [mediaPreviewUrl]);

  const nearestMatch = useMemo(
    () => findNearestStation(stations, selectedCategory, coordinates),
    [stations, selectedCategory, coordinates]
  );

  const categoryStations = useMemo(() => {
    if (selectedCategory === 'general') return stations;
    const filtered = stations.filter((s) => s.category === selectedCategory);
    return filtered.length > 0 ? filtered : stations;
  }, [stations, selectedCategory]);

  const activeStation = useMemo(() => {
    if (manualStationId) {
      const found = categoryStations.find((s) => s.id === manualStationId);
      if (found) return found;
    }
    return nearestMatch?.station || null;
  }, [manualStationId, categoryStations, nearestMatch]);

  const handleToggleCategory = (catId: Exclude<EmergencyCategory, 'general'>) => {
    playTapFeedback(silentMode);
    setManualStationId('');
    setSelectedCategory((prev) => (prev === catId ? 'general' : catId));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (mediaPreviewUrl) {
      URL.revokeObjectURL(mediaPreviewUrl);
    }

    setMediaFile(file);
    setMediaPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveMedia = () => {
    if (mediaPreviewUrl) {
      URL.revokeObjectURL(mediaPreviewUrl);
    }
    setMediaFile(null);
    setMediaPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const buildCombinedAddress = (): string => {
    const userText = landmark.trim();
    const autoText = detectedAddress.trim();
    if (userText && autoText) {
      return `${userText} (${autoText})`;
    }
    if (userText) return userText;
    if (autoText) return autoText;
    if (coordinates.latitude !== null && coordinates.longitude !== null) {
      return `${coordinates.latitude.toFixed(5)}, ${coordinates.longitude.toFixed(5)} (Uyo Area)`;
    }
    return 'Uyo, Akwa Ibom State (Location Unavailable)';
  };

  const handleTriggerSOS = async () => {
    if (isSubmitting) return;
    playTapFeedback(silentMode);
    await onSubmit({
      emergency_type: selectedCategory,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      address: buildCombinedAddress(),
      description,
      phone,
      mediaFile,
      targetStation: activeStation,
    });
  };

  const hasOptionalData = Boolean(description.trim() || phone.trim() || mediaFile);
  const isVideo = mediaFile?.type.startsWith('video/');

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-4 sm:py-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Primary Emergency Reporting Column */}
        <div className="space-y-4 lg:col-span-7">
          {/* Silent Mode Discretion Toggle */}
          <section aria-label="Silent Mode Toggle">
            <button
              type="button"
              role="switch"
              aria-checked={silentMode}
              onClick={onToggleSilentMode}
              className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.99] ${
                silentMode
                  ? 'border-sky-500/50 bg-sky-950/50 text-slate-100'
                  : 'border-slate-800 bg-slate-900/90 text-slate-200 hover:border-slate-700'
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    silentMode
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {silentMode ? (
                    <VolumeX className="h-4.5 w-4.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4.5 w-4.5" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">Silent Mode</span>
                    {selectedCategory === 'security' && !silentMode && (
                      <span className="text-[11px] font-semibold text-sky-400">
                        Recommended for security threats
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-slate-400">
                    {silentMode
                      ? 'Active — screen dimmed & UI sounds/vibration muted'
                      : 'Dims screen brightness & mutes UI sounds for discreet reporting'}
                  </p>
                </div>
              </div>

              <span
                aria-hidden="true"
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
                  silentMode
                    ? 'border-sky-400 bg-sky-600'
                    : 'border-slate-600 bg-slate-800'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                    silentMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>
          </section>

          {/* Location & Reverse-Geocoded Address Card */}
          <section
            aria-label="Current Location"
            className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-red-400" aria-hidden="true" />
                  <span>Detected Location</span>
                  {coordinates.latitude !== null && coordinates.longitude !== null && (
                    <span className="font-mono text-[11px] tabular-nums text-slate-400">
                      · {coordinates.latitude.toFixed(5)}, {coordinates.longitude.toFixed(5)}
                      {coordinates.accuracy ? ` (±${coordinates.accuracy}m)` : ''}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm font-semibold text-slate-100 leading-snug">
                  {gpsStatus === 'locating' && !detectedAddress
                    ? 'Acquiring GPS coordinates in Uyo...'
                    : isGeocoding && !detectedAddress
                      ? 'Resolving street / area name...'
                      : detectedAddress
                        ? detectedAddress
                        : gpsStatus === 'locked'
                          ? 'GPS locked — add a nearby landmark below if indoors'
                          : locationError || 'Location unavailable — type your street or landmark below'}
                </p>
              </div>

              {gpsStatus !== 'locating' && (
                <button
                  type="button"
                  onClick={onRetryLocation}
                  aria-label="Refresh GPS location"
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200 transition-colors hover:bg-slate-700 active:scale-[0.97]"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="mt-3">
              <label htmlFor="landmark-input" className="sr-only">
                Edit Landmark or Address
              </label>
              <input
                id="landmark-input"
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="Edit Landmark / Address (e.g. Near Ibom Plaza, Oron Rd)"
                className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
              />
            </div>
          </section>

          {/* Step 1 — Quick Category Selector */}
          <section aria-label="Emergency Category">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-200">
                1. Select Emergency Type
              </h2>
              <span className="text-xs font-medium text-slate-400">
                {selectedCategory === 'general' ? 'Optional' : 'Tap again to clear'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleToggleCategory(cat.id)}
                    className={`relative flex min-h-[104px] flex-col items-center justify-center rounded-2xl border p-3 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98] ${
                      isSelected
                        ? cat.activeClass
                        : 'border-slate-800 bg-slate-900/90 text-slate-100 hover:border-slate-700 hover:bg-slate-800/80'
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className={`absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full ${cat.badgeClass}`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                    <span className="text-2xl sm:text-3xl leading-none" aria-hidden="true">
                      {cat.emoji}
                    </span>
                    <span className="mt-2 text-sm font-extrabold tracking-tight text-white">
                      {cat.label}
                    </span>
                    <span className="mt-0.5 text-[11px] font-medium text-slate-300 leading-tight">
                      {cat.sublabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Matched Uyo Responder Target (included in n8n message) */}
          {activeStation && (
            <section
              aria-label="Target Uyo Responder"
              className="rounded-2xl border border-slate-800 bg-slate-900/80 px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                    <Building2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>
                      Responder Target
                      {nearestMatch && nearestMatch.station.id === activeStation.id && nearestMatch.distanceKm !== null
                        ? ` · Nearest (${nearestMatch.distanceKm} km)`
                        : ''}
                    </span>
                  </div>
                  <select
                    aria-label="Select Uyo Hospital or Station"
                    value={activeStation.id}
                    onChange={(e) => setManualStationId(e.target.value)}
                    className="mt-1 w-full truncate rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-bold text-white focus:border-red-500 focus:outline-none"
                  >
                    {categoryStations.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                        {s.phone ? ` (${s.phone})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={onOpenStations}
                  className="min-h-[40px] shrink-0 rounded-xl border border-slate-700 bg-slate-800 px-3 text-xs font-bold text-slate-200 hover:bg-slate-700"
                >
                  Directory
                </button>
              </div>
            </section>
          )}

          {/* Step 2 — Primary SOS Action */}
          <section aria-label="Send SOS Alert" className="pt-1">
            <div className="relative">
              {!isSubmitting && !silentMode && (
                <div
                  aria-hidden="true"
                  className="sos-pulse-ring pointer-events-none absolute inset-0 rounded-2xl border-2 border-red-500/70"
                />
              )}
              <button
                type="button"
                onClick={() => void handleTriggerSOS()}
                disabled={isSubmitting}
                className={`relative flex min-h-[76px] w-full items-center justify-center gap-3 rounded-2xl px-6 py-4 text-lg font-extrabold tracking-wide transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.985] disabled:cursor-wait disabled:opacity-90 sm:min-h-[84px] sm:text-xl ${
                  silentMode
                    ? 'border border-red-700/80 bg-red-900/90 text-red-100 hover:bg-red-900'
                    : 'bg-[#DC2626] text-white shadow-xl shadow-red-950/50 hover:bg-red-700'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                    <span>Dispatching alert to responders...</span>
                  </>
                ) : (
                  <span>{silentMode ? 'SEND SILENT SOS ALERT' : 'SEND SOS ALERT'}</span>
                )}
              </button>
            </div>

            <p className="mt-2 text-center text-xs font-medium text-slate-400">
              {selectedCategory === 'general'
                ? 'Sends SOS + nearest Uyo station details to responders.'
                : `Sends ${selectedCategory.toUpperCase()} alert & shows immediate safety steps.`}
            </p>
          </section>

          {/* Mobile Step 3 — Collapsible Optional Evidence & Details */}
          <section
            aria-label="Optional Details and Media"
            className="rounded-2xl border border-slate-800 bg-slate-900/80 lg:hidden"
          >
            <button
              type="button"
              aria-expanded={isDetailsOpen}
              onClick={() => setIsDetailsOpen((prev) => !prev)}
              className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-bold text-slate-200 transition-colors hover:bg-slate-800/50 rounded-2xl"
            >
              <span className="flex items-center gap-2">
                <span>Add Details, Phone or Photo (Optional)</span>
                {hasOptionalData && (
                  <span className="rounded-md bg-red-600/25 px-2 py-0.5 text-[11px] font-bold text-red-300">
                    Added
                  </span>
                )}
              </span>
              {isDetailsOpen ? (
                <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
              )}
            </button>

            {isDetailsOpen && (
              <div className="space-y-3.5 border-t border-slate-800 px-4 pt-3.5 pb-4">
                <div>
                  <label
                    htmlFor="description-mobile"
                    className="mb-1.5 block text-xs font-semibold text-slate-300"
                  >
                    What&apos;s happening? (Optional)
                  </label>
                  <textarea
                    id="description-mobile"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief details: e.g. heavy bleeding, smoke in hallway, intruder..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone-mobile"
                    className="mb-1.5 block text-xs font-semibold text-slate-300"
                  >
                    Your phone number for callback (Optional)
                  </label>
                  <input
                    id="phone-mobile"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0803 123 4567"
                    className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                  />
                </div>

                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="sr-only"
                    id="media-upload-mobile"
                  />
                  {!mediaFile ? (
                    <label
                      htmlFor="media-upload-mobile"
                      className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-600 bg-slate-950/60 px-4 py-3 text-sm font-bold text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800/70"
                    >
                      <Camera className="h-4 w-4 text-red-400" aria-hidden="true" />
                      <span>📷 Attach Photo or Video</span>
                    </label>
                  ) : (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-950/80 p-2.5">
                      <div className="flex min-w-0 items-center gap-3">
                        {mediaPreviewUrl &&
                          (isVideo ? (
                            <video
                              src={mediaPreviewUrl}
                              className="h-14 w-14 shrink-0 rounded-lg object-cover bg-black"
                              muted
                            />
                          ) : (
                            <img
                              src={mediaPreviewUrl}
                              alt="Attached emergency evidence preview"
                              className="h-14 w-14 shrink-0 rounded-lg object-cover"
                            />
                          ))}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">
                            {mediaFile.name}
                          </p>
                          <p className="text-[11px] text-slate-400 tabular-nums">
                            {isVideo ? 'Video' : 'Photo'} ·{' '}
                            {(mediaFile.size / (1024 * 1024)).toFixed(1)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveMedia}
                        aria-label="Remove attached media"
                        className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300 hover:bg-red-600/20 hover:text-red-300"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Desktop Secondary Column (Optional Details + Direct Uyo GSM Backup) */}
        <aside className="hidden space-y-4 lg:col-span-5 lg:block">
          <section
            aria-label="Optional Evidence and Details"
            className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5"
          >
            <h2 className="text-sm font-bold text-white">
              Optional Evidence &amp; Details
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Describing what is happening helps match immediate First Aid steps and gives responders clearer context.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="description-desktop"
                  className="mb-1.5 block text-xs font-semibold text-slate-300"
                >
                  What&apos;s happening? (Optional)
                </label>
                <textarea
                  id="description-desktop"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief details: e.g. heavy bleeding, smoke in hallway, intruder..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                />
              </div>

              <div>
                <label
                  htmlFor="phone-desktop"
                  className="mb-1.5 block text-xs font-semibold text-slate-300"
                >
                  Your phone number for callback (Optional)
                </label>
                <input
                  id="phone-desktop"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0803 123 4567"
                  className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30"
                />
              </div>

              <div>
                <input
                  type="file"
                  accept="image/*,video/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="sr-only"
                  id="media-upload-desktop"
                />
                {!mediaFile ? (
                  <label
                    htmlFor="media-upload-desktop"
                    className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-600 bg-slate-950/60 px-4 py-3 text-sm font-bold text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800/70"
                  >
                    <Camera className="h-4 w-4 text-red-400" aria-hidden="true" />
                    <span>📷 Attach Photo or Video</span>
                  </label>
                ) : (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-950/80 p-2.5">
                    <div className="flex min-w-0 items-center gap-3">
                      {mediaPreviewUrl &&
                        (isVideo ? (
                          <video
                            src={mediaPreviewUrl}
                            className="h-14 w-14 shrink-0 rounded-lg object-cover bg-black"
                            muted
                          />
                        ) : (
                          <img
                            src={mediaPreviewUrl}
                            alt="Attached emergency evidence preview"
                            className="h-14 w-14 shrink-0 rounded-lg object-cover"
                          />
                        ))}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">
                          {mediaFile.name}
                        </p>
                        <p className="text-[11px] text-slate-400 tabular-nums">
                          {isVideo ? 'Video' : 'Photo'} ·{' '}
                          {(mediaFile.size / (1024 * 1024)).toFixed(1)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveMedia}
                      aria-label="Remove attached media"
                      className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300 hover:bg-red-600/20 hover:text-red-300"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Direct Local Uyo GSM Call Card */}
          <section
            aria-label="Direct Local Uyo Call"
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
          >
            <h3 className="text-sm font-bold text-white">
              Direct Local Uyo Call
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {activeStation
                ? `Nearest matched station: ${activeStation.name} (${activeStation.address}).`
                : 'Select or add partner hospitals, police stations, and fire stations in Uyo.'}
            </p>
            {activeStation?.phone ? (
              <a
                href={`tel:${activeStation.phone.replace(/\s+/g, '')}`}
                className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-600/20 px-4 py-2.5 text-sm font-bold text-emerald-200 transition-colors hover:bg-emerald-600/30"
              >
                <PhoneCall className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  Call {activeStation.name} ({activeStation.phone})
                </span>
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenStations}
                className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-100 transition-colors hover:bg-slate-700"
              >
                <Building2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span>Open Uyo Stations Directory</span>
              </button>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
};
