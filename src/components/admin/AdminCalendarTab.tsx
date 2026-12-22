import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { formatCurrency, formatDateShort } from '../../utils/bandHelpers';
import type { BookingRecord, BookingStatus, WebsiteSettings } from '../../types';

interface AdminCalendarTabProps {
  bookings: BookingRecord[];
  settings: WebsiteSettings;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function statusDotClass(status: BookingStatus): string {
  switch (status) {
    case 'Confirmed':
      return 'bg-emerald-600';
    case 'Pending':
      return 'bg-amber-500';
    case 'Completed':
      return 'bg-sky-600';
    case 'Declined':
    case 'Cancelled':
      return 'bg-rose-500';
  }
}

export const AdminCalendarTab: React.FC<AdminCalendarTabProps> = ({ bookings, settings }) => {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedIso, setSelectedIso] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`,
  );

  const byDate = useMemo(() => {
    const map = new Map<string, BookingRecord[]>();
    bookings.forEach((b) => {
      const existing = map.get(b.eventDate) || [];
      existing.push(b);
      map.set(b.eventDate, existing);
    });
    return map;
  }, [bookings]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });

  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectedList = byDate.get(selectedIso) || [];
  const hasConfirmedConflict =
    selectedList.filter((b) => b.status === 'Confirmed').length > 0 &&
    selectedList.filter((b) => b.status === 'Pending').length > 0;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Availability Calendar</h2>
        <p className="text-sm text-stone-600">
          Tap any date to view scheduled events and pending booking requests.
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-700 bg-white border border-stone-200 rounded-2xl px-4 py-3">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          Pending
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
          Confirmed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
          Completed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          Cancelled / Declined
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Month Grid */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="w-11 h-11 rounded-xl border border-stone-200 flex items-center justify-center hover:bg-stone-100"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-base sm:text-lg">{monthLabel}</h3>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="w-11 h-11 rounded-xl border border-stone-200 flex items-center justify-center hover:bg-stone-100"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-stone-500">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-1.5">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((day, idx) => {
              if (day === null) return <div key={`empty-${idx}`} />;
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const items = byDate.get(iso) || [];
              const isSelected = iso === selectedIso;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedIso(iso)}
                  className={`min-h-[48px] rounded-xl border flex flex-col items-center justify-center gap-1 text-sm tabular-nums transition-colors ${
                    isSelected
                      ? 'bg-[#141413] text-white border-[#141413] font-bold'
                      : 'bg-stone-50 border-stone-200 text-stone-800 hover:border-amber-500'
                  }`}
                >
                  <span>{day}</span>
                  {items.length > 0 && (
                    <span className="flex items-center gap-0.5">
                      {items.slice(0, 3).map((item) => (
                        <span
                          key={item.id}
                          className={`w-1.5 h-1.5 rounded-full ${statusDotClass(item.status)}`}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Events */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3">
            <h3 className="font-bold text-base">{formatDateShort(selectedIso)}</h3>
            <span className="text-xs text-stone-500 tabular-nums">
              {selectedList.length} {selectedList.length === 1 ? 'booking' : 'bookings'}
            </span>
          </div>

          {hasConfirmedConflict && settings.doubleBookingWarning && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                This date has both a Confirmed booking and Pending request(s). Review before confirming another event.
              </span>
            </div>
          )}

          {selectedList.length === 0 ? (
            <p className="text-sm text-stone-500 py-6 text-center">
              No bookings recorded for this date.
            </p>
          ) : (
            <div className="space-y-3">
              {selectedList.map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-xl bg-[#FAF9F6] border border-stone-200 space-y-1.5 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#141413]">{b.fullName}</span>
                    <span className="text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${statusDotClass(b.status)}`} />
                      {b.status}
                    </span>
                  </div>
                  <div className="text-xs text-stone-600">
                    {b.serviceNameSnapshot} · {b.eventLocation}
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1 text-stone-500">
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{b.referenceNumber}</span>
                    <span className="font-semibold text-[#141413] tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                      {b.pricingMethodSnapshot === 'custom'
                        ? 'Custom quote'
                        : formatCurrency(b.estimatedTotal, settings.currency)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
