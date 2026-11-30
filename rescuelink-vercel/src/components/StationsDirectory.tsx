import React, { useMemo, useState } from 'react';
import {
  Plus,
  PhoneCall,
  Send,
  Pencil,
  Trash2,
  MapPin,
  Check,
  X,
  RotateCcw,
  Loader2,
  Search,
} from 'lucide-react';
import {
  Coordinates,
  EmergencyReport,
  ResponderStation,
  StationCategory,
} from '../types/emergency';
import { calculateDistanceKm } from '../services/stationService';

interface StationsDirectoryProps {
  stations: ResponderStation[];
  coordinates: Coordinates;
  detectedAddress: string;
  onAddStation: (station: Omit<ResponderStation, 'id'>) => void;
  onUpdateStation: (station: ResponderStation) => void;
  onDeleteStation: (id: string) => void;
  onResetDefaults: () => void;
  onSendStationMessage: (
    station: ResponderStation,
    messageText: string,
    callerPhone: string
  ) => Promise<EmergencyReport>;
}

const CATEGORY_META: Record<
  StationCategory,
  { emoji: string; label: string; badgeClass: string }
> = {
  medical: {
    emoji: '🚑',
    label: 'Hospital',
    badgeClass: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  },
  security: {
    emoji: '🚓',
    label: 'Police Station',
    badgeClass: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  },
  fire: {
    emoji: '🔥',
    label: 'Fire Station',
    badgeClass: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
  },
};

export const StationsDirectory: React.FC<StationsDirectoryProps> = ({
  stations,
  coordinates,
  detectedAddress,
  onAddStation,
  onUpdateStation,
  onDeleteStation,
  onResetDefaults,
  onSendStationMessage,
}) => {
  const [filter, setFilter] = useState<'all' | StationCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Add / Edit form state
  const [formCategory, setFormCategory] = useState<StationCategory>('medical');
  const [formName, setFormName] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formNotes, setFormNotes] = useState('');

  // Inline n8n dispatch message state per station
  const [messagingId, setMessagingId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [callerPhone, setCallerPhone] = useState('');
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sentFeedback, setSentFeedback] = useState<{
    stationId: string;
    status: 'sent' | 'queued' | 'failed';
  } | null>(null);

  const enrichedStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stations
      .filter((s) => (filter === 'all' ? true : s.category === filter))
      .filter((s) =>
        q
          ? s.name.toLowerCase().includes(q) ||
            s.address.toLowerCase().includes(q) ||
            s.phone.toLowerCase().includes(q)
          : true
      )
      .map((s) => ({
        station: s,
        distanceKm:
          coordinates.latitude !== null && coordinates.longitude !== null
            ? calculateDistanceKm(
                coordinates.latitude,
                coordinates.longitude,
                s.latitude,
                s.longitude
              )
            : null,
      }))
      .sort((a, b) => {
        if (a.distanceKm !== null && b.distanceKm !== null) {
          return a.distanceKm - b.distanceKm;
        }
        return 0;
      });
  }, [stations, filter, searchQuery, coordinates]);

  const openAddForm = () => {
    setEditingId(null);
    setFormCategory(filter === 'all' ? 'medical' : filter);
    setFormName('');
    setFormAddress('');
    setFormPhone('');
    setFormNotes('');
    setShowAddForm(true);
  };

  const startEdit = (station: ResponderStation) => {
    setShowAddForm(false);
    setEditingId(station.id);
    setFormCategory(station.category);
    setFormName(station.name);
    setFormAddress(station.address);
    setFormPhone(station.phone);
    setFormNotes(station.notes || '');
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    onAddStation({
      category: formCategory,
      name: formName.trim(),
      address: formAddress.trim() || 'Uyo, Akwa Ibom State',
      phone: formPhone.trim(),
      latitude: coordinates.latitude ?? 5.0377,
      longitude: coordinates.longitude ?? 7.9128,
      notes: formNotes.trim() || undefined,
      isCustom: true,
    });
    setShowAddForm(false);
  };

  const handleSaveEdit = (existing: ResponderStation) => {
    if (!formName.trim()) return;
    onUpdateStation({
      ...existing,
      category: formCategory,
      name: formName.trim(),
      address: formAddress.trim() || existing.address,
      phone: formPhone.trim(),
      notes: formNotes.trim() || undefined,
    });
    setEditingId(null);
  };

  const handleOpenMessage = (station: ResponderStation) => {
    setMessagingId((prev) => (prev === station.id ? null : station.id));
    setMessageText('');
    setSentFeedback(null);
  };

  const handleSendToN8n = async (station: ResponderStation) => {
    setSendingId(station.id);
    try {
      const result = await onSendStationMessage(
        station,
        messageText || `Urgent emergency alert for ${station.name}`,
        callerPhone
      );
      setSentFeedback({ stationId: station.id, status: result.status });
      setMessagingId(null);
      setMessageText('');
    } finally {
      setSendingId(null);
    }
  };

  const hospitalCount = stations.filter((s) => s.category === 'medical').length;
  const policeCount = stations.filter((s) => s.category === 'security').length;
  const fireCount = stations.filter((s) => s.category === 'fire').length;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-4 sm:py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Uyo Responder Directory
          </h1>
          <p className="mt-0.5 text-xs font-medium text-slate-400 sm:text-sm">
            Partner hospitals, police &amp; fire stations in Uyo. Call GSM directly or send a quick message.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-red-700"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Station</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              title="Restore default Uyo list"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onResetDefaults();
                  setConfirmReset(false);
                }}
                className="min-h-[44px] rounded-xl bg-amber-600 px-3 py-2 text-xs font-bold text-white hover:bg-amber-700"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Station Form */}
      {showAddForm && (
        <form
          onSubmit={handleSaveNew}
          className="mt-4 space-y-3 rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-white">
              Add Partner Hospital or Station in Uyo
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              aria-label="Close form"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Type
              </label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as StationCategory)}
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
              >
                <option value="medical">🚑 Hospital / Medical</option>
                <option value="security">🚓 Police Station</option>
                <option value="fire">🔥 Fire Station</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Station / Hospital Name *
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. LifeCare Clinic, Oron Road"
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-red-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Direct GSM / WhatsApp Phone
              </label>
              <input
                type="tel"
                inputMode="tel"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
                placeholder="e.g. 0803 000 0000"
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-red-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Uyo Street / Area
              </label>
              <input
                type="text"
                value={formAddress}
                onChange={(e) => setFormAddress(e.target.value)}
                placeholder="e.g. Shelter Afrique Estate, Uyo"
                className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-red-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="e.g. 24/7 emergency desk, DPO line, ambulance contact"
              className="min-h-[44px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-red-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
            >
              Save to Uyo Directory
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Bar */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-4 gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[40px] rounded-lg px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
              filter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All ({stations.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('medical')}
            className={`min-h-[40px] rounded-lg px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
              filter === 'medical' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🚑 {hospitalCount}
          </button>
          <button
            type="button"
            onClick={() => setFilter('security')}
            className={`min-h-[40px] rounded-lg px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
              filter === 'security' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🚓 {policeCount}
          </button>
          <button
            type="button"
            onClick={() => setFilter('fire')}
            className={`min-h-[40px] rounded-lg px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
              filter === 'fire' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            🔥 {fireCount}
          </button>
        </div>

        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Uyo station or road..."
            className="min-h-[44px] w-full rounded-xl border border-slate-800 bg-slate-900 pl-9 pr-3 text-xs text-white placeholder:text-slate-400 focus:border-red-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Station Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {enrichedStations.map(({ station, distanceKm }) => {
          const meta = CATEGORY_META[station.category];
          const isEditing = editingId === station.id;
          const isMessaging = messagingId === station.id;
          const justSent =
            sentFeedback && sentFeedback.stationId === station.id
              ? sentFeedback.status
              : null;

          if (isEditing) {
            return (
              <div
                key={station.id}
                className="space-y-3 rounded-2xl border border-sky-500/40 bg-slate-900 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-300">Edit Station Details</span>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Station Name"
                  className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                />
                <input
                  type="tel"
                  inputMode="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="Direct GSM / WhatsApp Number"
                  className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                />
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Uyo Address / Landmark"
                  className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                />
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Notes"
                  className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="min-h-[40px] rounded-xl border border-slate-700 bg-slate-800 px-3 text-xs font-bold text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(station)}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save</span>
                  </button>
                </div>
              </div>
            );
          }

          return (
            <article
              key={station.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                  >
                    <span aria-hidden="true">{meta.emoji}</span>
                    <span>{meta.label}</span>
                  </span>

                  <div className="flex items-center gap-1">
                    {distanceKm !== null && (
                      <span className="mr-1 font-mono text-[11px] font-semibold tabular-nums text-slate-400">
                        {distanceKm} km
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => startEdit(station)}
                      aria-label={`Edit ${station.name}`}
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteStation(station.id)}
                      aria-label={`Remove ${station.name}`}
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-600/20 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h2 className="mt-2.5 text-base font-extrabold text-white leading-snug">
                  {station.name}
                </h2>

                <div className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-300">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span>{station.address}</span>
                </div>

                {station.notes && (
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    {station.notes}
                  </p>
                )}

                <div className="mt-2.5 font-mono text-xs font-bold tabular-nums text-slate-200">
                  {station.phone ? (
                    <span>GSM: {station.phone}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startEdit(station)}
                      className="font-sans text-xs font-semibold text-amber-400 underline decoration-amber-400/50 underline-offset-2"
                    >
                      + Add direct GSM phone number
                    </button>
                  )}
                </div>
              </div>

              {justSent && (
                <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-200">
                  {justSent === 'sent'
                    ? '✓ Quick message sent.'
                    : justSent === 'queued'
                      ? '⏳ Offline — queued to send automatically when back online.'
                      : '⚠️ Dispatch failed — check Dashboard to retry.'}
                </div>
              )}

              {isMessaging && (
                <div className="mt-3 space-y-2 rounded-xl border border-slate-700 bg-slate-950/80 p-3">
                  <p className="text-[11px] font-semibold text-slate-300">
                    Send quick message to <strong className="text-white">{station.name}</strong>
                    {detectedAddress ? ` from ${detectedAddress}` : ''}:
                  </p>
                  <textarea
                    rows={2}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Type urgent message details..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-red-500 focus:outline-none"
                  />
                  <input
                    type="tel"
                    inputMode="tel"
                    value={callerPhone}
                    onChange={(e) => setCallerPhone(e.target.value)}
                    placeholder="Your callback number (Optional)"
                    className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-white placeholder:text-slate-500 focus:border-red-500 focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setMessagingId(null)}
                      className="min-h-[38px] rounded-lg border border-slate-700 px-3 text-xs font-bold text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={sendingId === station.id}
                      onClick={() => void handleSendToN8n(station)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-red-600 px-3.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      {sendingId === station.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      <span>Send Quick Message</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Card Action Bar */}
              <div className="mt-3.5 flex items-center gap-2 border-t border-slate-800/80 pt-3">
                {station.phone ? (
                  <a
                    href={`tel:${station.phone.replace(/\s+/g, '')}`}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-600/20 px-3 py-2 text-xs font-bold text-emerald-200 transition-colors hover:bg-emerald-600/30"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Call Direct</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(station)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-slate-700"
                  >
                    <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Number</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleOpenMessage(station)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-500/40 bg-red-600/20 px-3 py-2 text-xs font-bold text-red-200 transition-colors hover:bg-red-600/30"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Quick Message</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
