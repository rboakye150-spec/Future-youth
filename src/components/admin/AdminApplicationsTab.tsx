import React, { useMemo, useState } from 'react';
import { deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { MessageCircle, Phone, Search, Trash2, X, Check } from 'lucide-react';
import { db, getFriendlyErrorMessage } from '../../firebase';
import { buildWhatsAppUrl, formatTimestamp } from '../../utils/bandHelpers';
import { SafeImage } from '../SafeImage';
import type { ApplicationStatus, WebsiteSettings, WorkerApplication } from '../../types';

interface AdminApplicationsTabProps {
  applications: WorkerApplication[];
  settings: WebsiteSettings;
  onRefresh: () => Promise<void>;
}

const APP_STATUSES: ApplicationStatus[] = [
  'New',
  'Under Review',
  'Contacted',
  'Accepted',
  'Rejected',
];

function getStatusClass(status: ApplicationStatus): string {
  switch (status) {
    case 'Accepted':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'New':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Under Review':
    case 'Contacted':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'Rejected':
      return 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

export const AdminApplicationsTab: React.FC<AdminApplicationsTabProps> = ({
  applications,
  settings,
  onRefresh,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<WorkerApplication | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return applications.filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          a.fullName.toLowerCase().includes(q) ||
          a.instrumentRole.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q) ||
          a.referenceNumber.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [applications, statusFilter, search]);

  const openApp = (app: WorkerApplication) => {
    setSelected(app);
    setNotesDraft(app.adminNotes || '');
    setFeedback(null);
  };

  const updateApp = async (id: string, status: ApplicationStatus, adminNotes: string) => {
    setSaving(true);
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'workerApplications', id), {
        status,
        adminNotes: adminNotes.trim().slice(0, 1500),
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      setSelected((prev) =>
        prev && prev.id === id ? { ...prev, status, adminNotes: adminNotes.trim() } : prev,
      );
      setFeedback(`Application updated to ${status}.`);
    } catch (err) {
      setFeedback(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteApp = async (id: string) => {
    if (!window.confirm('Delete this worker application permanently?')) return;
    setSaving(true);
    try {
      await deleteDoc(doc(db, 'workerApplications', id));
      setSelected(null);
      await onRefresh();
    } catch (err) {
      setFeedback(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Worker Applications</h2>
          <p className="text-sm text-stone-600">
            Musicians, vocalists, and crew who applied to join {settings.bandName}.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, instrument..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {['ALL', ...APP_STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              statusFilter === st
                ? 'bg-[#141413] text-white'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
            }`}
          >
            {st === 'ALL' ? `All (${applications.length})` : st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-sm text-stone-500">
          No applications match this filter yet.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <div
              key={app.id}
              className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                {app.photoUrl && (
                  <SafeImage
                    src={app.photoUrl}
                    alt={app.fullName}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 border border-stone-200"
                  />
                )}
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                    <span
                      className="font-semibold text-stone-700"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {app.referenceNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatTimestamp(app.createdAt)}</span>
                  </div>
                  <h3 className="font-bold text-[#141413] text-base">{app.fullName}</h3>
                  <div className="text-sm text-stone-600">
                    {app.instrumentRole} · {app.yearsExperience} yrs · {app.location}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span
                  className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${getStatusClass(app.status)}`}
                >
                  {app.status}
                </span>
                <button
                  type="button"
                  onClick={() => openApp(app)}
                  className="h-10 px-4 rounded-xl bg-[#141413] text-white text-xs font-semibold hover:bg-stone-800"
                >
                  Review
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 space-y-5 animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
              <div className="flex items-center gap-3">
                {selected.photoUrl && (
                  <SafeImage
                    src={selected.photoUrl}
                    alt={selected.fullName}
                    className="w-14 h-14 rounded-xl object-cover border border-stone-200 shrink-0"
                  />
                )}
                <div>
                  <div
                    className="text-xs font-semibold text-stone-500"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {selected.referenceNumber}
                  </div>
                  <h3 className="text-xl font-bold text-[#141413]">{selected.fullName}</h3>
                  <div className="text-xs text-stone-600">{selected.instrumentRole}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-500 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm bg-[#FAF9F6] border border-stone-200 rounded-2xl p-4">
              <div>
                <div className="text-xs text-stone-500">Phone</div>
                <div className="font-semibold">{selected.phoneNumber}</div>
              </div>
              <div>
                <div className="text-xs text-stone-500">Location</div>
                <div className="font-semibold">{selected.location}</div>
              </div>
              <div>
                <div className="text-xs text-stone-500">Experience</div>
                <div className="font-semibold tabular-nums">{selected.yearsExperience} years</div>
              </div>
              <div>
                <div className="text-xs text-stone-500">Availability</div>
                <div className="font-semibold">{selected.availability}</div>
              </div>
              {selected.previousBandExperience && (
                <div className="col-span-2 pt-2 border-t border-stone-200">
                  <div className="text-xs text-stone-500 mb-0.5">Previous Band Experience</div>
                  <p className="text-sm text-stone-700">{selected.previousBandExperience}</p>
                </div>
              )}
              <div className="col-span-2 pt-2 border-t border-stone-200">
                <div className="text-xs text-stone-500 mb-0.5">Introduction</div>
                <p className="text-sm text-stone-700 whitespace-pre-wrap">{selected.introduction}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-stone-600">Application Status</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {APP_STATUSES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={saving}
                    onClick={() => void updateApp(selected.id, status, notesDraft)}
                    className={`h-11 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1 ${
                      selected.status === status
                        ? 'bg-[#141413] text-white border-[#141413]'
                        : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {selected.status === status && <Check className="w-3.5 h-3.5" />}
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="app-notes" className="text-xs font-semibold text-stone-600 block">
                Private Notes (hidden from applicants)
              </label>
              <textarea
                id="app-notes"
                rows={3}
                maxLength={1500}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Audition date, strengths, feedback..."
                className="w-full p-3.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
              <button
                type="button"
                disabled={saving}
                onClick={() => void updateApp(selected.id, selected.status, notesDraft)}
                className="w-full h-11 rounded-xl bg-amber-500 text-[#141413] text-sm font-semibold hover:bg-amber-400 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Private Notes'}
              </button>
            </div>

            {feedback && (
              <div className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                {feedback}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-200">
              <button
                type="button"
                disabled={saving}
                onClick={() => void deleteApp(selected.id)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-900 min-h-[40px]"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${selected.phoneNumber}`}
                  className="h-10 px-3.5 rounded-xl border border-stone-300 text-xs font-semibold inline-flex items-center gap-1.5 text-stone-800"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call
                </a>
                <a
                  href={buildWhatsAppUrl(
                    selected.phoneNumber,
                    `Hello ${selected.fullName}, thank you for applying to join ${settings.bandName} (${selected.referenceNumber}).`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-4 rounded-xl bg-[#16A34A] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#15803D]"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
