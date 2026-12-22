import React, { useMemo, useState } from 'react';
import { deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import {
  AlertTriangle,
  MessageCircle,
  Phone,
  Search,
  Trash2,
  X,
  Check,
} from 'lucide-react';
import { db, getFriendlyErrorMessage } from '../../firebase';
import {
  buildWhatsAppUrl,
  formatCurrency,
  formatDateShort,
  formatTimestamp,
  getPricingMethodLabel,
} from '../../utils/bandHelpers';
import type { BookingRecord, BookingStatus, WebsiteSettings } from '../../types';

interface AdminBookingsTabProps {
  bookings: BookingRecord[];
  settings: WebsiteSettings;
  onRefresh: () => Promise<void>;
}

const STATUS_OPTIONS: BookingStatus[] = ['Pending', 'Confirmed', 'Declined', 'Cancelled', 'Completed'];

function getStatusClasses(status: BookingStatus): string {
  switch (status) {
    case 'Confirmed':
      return 'text-emerald-800 bg-emerald-50 border-emerald-200';
    case 'Pending':
      return 'text-amber-800 bg-amber-50 border-amber-200';
    case 'Completed':
      return 'text-sky-800 bg-sky-50 border-sky-200';
    case 'Declined':
    case 'Cancelled':
      return 'text-rose-800 bg-rose-50 border-rose-200';
  }
}

export const AdminBookingsTab: React.FC<AdminBookingsTabProps> = ({
  bookings,
  settings,
  onRefresh,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<BookingRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Map confirmed dates so we can warn owner of conflicting bookings
  const confirmedDates = useMemo(() => {
    const counts = new Map<string, number>();
    bookings.forEach((b) => {
      if (b.status === 'Confirmed') {
        counts.set(b.eventDate, (counts.get(b.eventDate) || 0) + 1);
      }
    });
    return counts;
  }, [bookings]);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          b.fullName.toLowerCase().includes(q) ||
          b.referenceNumber.toLowerCase().includes(q) ||
          b.serviceNameSnapshot.toLowerCase().includes(q) ||
          b.eventLocation.toLowerCase().includes(q) ||
          b.phoneNumber.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, statusFilter, search]);

  const openDetails = (booking: BookingRecord) => {
    setSelectedBooking(booking);
    setNotesDraft(booking.adminNotes || '');
    setFeedback(null);
  };

  const updateBooking = async (bookingId: string, status: BookingStatus, adminNotes: string) => {
    setSaving(true);
    setFeedback(null);
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status,
        adminNotes: adminNotes.trim().slice(0, 1500),
        updatedAt: serverTimestamp(),
      });
      await onRefresh();
      setSelectedBooking((prev) =>
        prev && prev.id === bookingId ? { ...prev, status, adminNotes: adminNotes.trim() } : prev,
      );
      setFeedback(`Booking updated to ${status}.`);
    } catch (err) {
      setFeedback(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteBooking = async (bookingId: string) => {
    if (!window.confirm('Delete this booking permanently?')) return;
    setSaving(true);
    try {
      await deleteDoc(doc(db, 'bookings', bookingId));
      setSelectedBooking(null);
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
          <h2 className="text-2xl font-bold tracking-tight">Bookings</h2>
          <p className="text-sm text-stone-600">
            Review guest requests, confirm dates, and preserve price snapshots.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ref, location..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600"
          />
        </div>
      </div>

      {/* Interactive status filters */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {['ALL', ...STATUS_OPTIONS].map((st) => (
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
            {st === 'ALL' ? `All (${bookings.length})` : st}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-sm text-stone-500">
          No bookings match this filter yet.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => {
            const hasConflict =
              settings.doubleBookingWarning &&
              b.status === 'Pending' &&
              (confirmedDates.get(b.eventDate) || 0) > 0;
            return (
              <div
                key={b.id}
                className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                      <span
                        className="font-semibold text-stone-700 tabular-nums"
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        {b.referenceNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Submitted {formatTimestamp(b.createdAt)}</span>
                    </div>
                    <h3 className="font-bold text-[#141413] text-base">{b.fullName}</h3>
                    <div className="text-sm text-stone-600">
                      {b.serviceNameSnapshot} · {formatDateShort(b.eventDate)} · {b.eventLocation}
                    </div>
                  </div>

                  <div className="text-right space-y-1 shrink-0">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-lg border text-xs font-semibold ${getStatusClasses(b.status)}`}
                    >
                      {b.status}
                    </span>
                    <div
                      className="text-sm font-bold text-[#141413] tabular-nums"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {b.pricingMethodSnapshot === 'custom'
                        ? 'Custom quote'
                        : formatCurrency(b.estimatedTotal, settings.currency)}
                    </div>
                  </div>
                </div>

                {hasConflict && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      Heads up: Another booking is already <strong>Confirmed</strong> on{' '}
                      {formatDateShort(b.eventDate)}.
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openDetails(b)}
                    className="h-10 px-4 rounded-xl bg-[#141413] text-white text-xs font-semibold hover:bg-stone-800 transition-colors"
                  >
                    View & Manage
                  </button>
                  <a
                    href={`tel:${b.phoneNumber}`}
                    className="h-10 px-3.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-stone-100"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      b.phoneNumber,
                      `Hello ${b.fullName}, regarding your ${settings.bandName} booking request (${b.referenceNumber}) for ${b.serviceNameSnapshot} on ${formatDateShort(b.eventDate)}.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-10 px-3.5 rounded-xl bg-[#16A34A] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#15803D]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Modal / Bottom Sheet */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 space-y-5 animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
              <div>
                <div
                  className="text-xs font-semibold text-stone-500 tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {selectedBooking.referenceNumber}
                </div>
                <h3 className="text-xl font-bold text-[#141413] mt-0.5">
                  {selectedBooking.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-500 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm bg-[#FAF9F6] border border-stone-200 rounded-2xl p-4">
              <div>
                <div className="text-xs text-stone-500">Phone</div>
                <div className="font-semibold">{selectedBooking.phoneNumber}</div>
              </div>
              <div>
                <div className="text-xs text-stone-500">Event Date</div>
                <div className="font-semibold">{formatDateShort(selectedBooking.eventDate)}</div>
              </div>
              <div className="col-span-2">
                <div className="text-xs text-stone-500">Location</div>
                <div className="font-semibold">{selectedBooking.eventLocation}</div>
              </div>
              <div>
                <div className="text-xs text-stone-500">Service (Snapshot)</div>
                <div className="font-semibold">{selectedBooking.serviceNameSnapshot}</div>
              </div>
              <div>
                <div className="text-xs text-stone-500">Pricing (Snapshot)</div>
                <div className="font-semibold">
                  {getPricingMethodLabel(selectedBooking.pricingMethodSnapshot)}
                </div>
              </div>
              {selectedBooking.pricingMethodSnapshot === 'per_day' && (
                <div>
                  <div className="text-xs text-stone-500">Days</div>
                  <div className="font-semibold tabular-nums">{selectedBooking.numberOfDays}</div>
                </div>
              )}
              <div>
                <div className="text-xs text-stone-500">Estimated Total</div>
                <div
                  className="font-bold text-amber-700 tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {selectedBooking.pricingMethodSnapshot === 'custom'
                    ? 'Custom quote'
                    : formatCurrency(selectedBooking.estimatedTotal, settings.currency)}
                </div>
              </div>
              {selectedBooking.additionalMessage && (
                <div className="col-span-2 pt-2 border-t border-stone-200">
                  <div className="text-xs text-stone-500 mb-1">Client Message</div>
                  <p className="text-sm text-stone-700 whitespace-pre-wrap">
                    {selectedBooking.additionalMessage}
                  </p>
                </div>
              )}
            </div>

            {/* Quick Status Actions */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-stone-600">Change Status</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {STATUS_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={saving}
                    onClick={() => void updateBooking(selectedBooking.id, status, notesDraft)}
                    className={`h-11 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
                      selectedBooking.status === status
                        ? 'bg-[#141413] text-white border-[#141413]'
                        : 'bg-white border-stone-300 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {selectedBooking.status === status && <Check className="w-3.5 h-3.5" />}
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Private Admin Notes */}
            <div className="space-y-2">
              <label htmlFor="bk-admin-notes" className="text-xs font-semibold text-stone-600 block">
                Private Admin Notes (never visible to customers)
              </label>
              <textarea
                id="bk-admin-notes"
                rows={3}
                maxLength={1500}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Deposit notes, arrival time, equipment checklist..."
                className="w-full p-3.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void updateBooking(selectedBooking.id, selectedBooking.status, notesDraft)
                }
                className="w-full h-11 rounded-xl bg-amber-500 text-[#141413] text-sm font-semibold hover:bg-amber-400 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Private Notes'}
              </button>
            </div>

            {feedback && (
              <div className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                {feedback}
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-stone-200">
              <button
                type="button"
                disabled={saving}
                onClick={() => void deleteBooking(selectedBooking.id)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-900 min-h-[40px]"
              >
                <Trash2 className="w-4 h-4" />
                Delete Booking
              </button>
              <a
                href={buildWhatsAppUrl(
                  selectedBooking.phoneNumber,
                  `Hello ${selectedBooking.fullName}, regarding your booking (${selectedBooking.referenceNumber}) for ${selectedBooking.serviceNameSnapshot} on ${formatDateShort(selectedBooking.eventDate)}. Status: ${selectedBooking.status}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#16A34A] text-white text-xs font-semibold hover:bg-[#15803D]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Client
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
