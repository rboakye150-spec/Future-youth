import React, { useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  User,
  AlertCircle,
} from 'lucide-react';
import { db, getFriendlyErrorMessage } from '../firebase';
import { useBandData } from '../context/BandDataContext';
import {
  buildWhatsAppUrl,
  formatCurrency,
  formatDateShort,
  formatPriceWithMethod,
  generateDocId,
  generateReference,
  getPricingMethodLabel,
  getTodayIso,
} from '../utils/bandHelpers';
import { SafeImage } from './SafeImage';
import type { PublicView } from '../types';

interface BookingPageProps {
  initialServiceId?: string;
  initialPackageId?: string;
  onNavigate: (view: PublicView) => void;
}

interface SubmittedReceipt {
  referenceNumber: string;
  serviceName: string;
  packageName: string;
  eventDate: string;
  eventLocation: string;
  numberOfDays: number;
  pricingMethod: 'fixed' | 'per_day' | 'per_hour' | 'custom';
  estimatedTotal: number;
  currency: string;
}

export const BookingPage: React.FC<BookingPageProps> = ({
  initialServiceId,
  initialPackageId,
  onNavigate,
}) => {
  const { settings, services, packages } = useBandData();

  const activeServices = useMemo(
    () =>
      services.filter((s) => {
        if (!s.isActive) return false;
        if (s.pricingMethod === 'custom' && !settings.allowCustomQuote) return false;
        return true;
      }),
    [services, settings.allowCustomQuote],
  );

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId && activeServices.some((s) => s.id === initialServiceId)
      ? initialServiceId
      : '',
  );
  const [selectedPackageId, setSelectedPackageId] = useState<string>(initialPackageId || '');

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [numberOfDays, setNumberOfDays] = useState(1);
  const [additionalMessage, setAdditionalMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);

  const selectedService = activeServices.find((s) => s.id === selectedServiceId) || null;
  const matchingPackages = useMemo(
    () =>
      packages.filter(
        (p) => p.isActive && (!selectedService || p.serviceId === selectedService.id),
      ),
    [packages, selectedService],
  );
  const selectedPackage = matchingPackages.find((p) => p.id === selectedPackageId) || null;

  const activePrice = selectedPackage ? selectedPackage.price : selectedService?.defaultPrice ?? 0;
  const activeMethod = selectedPackage
    ? selectedPackage.pricingMethod
    : selectedService?.pricingMethod ?? 'fixed';

  const safeDays = Math.max(1, Math.min(30, Number(numberOfDays) || 1));
  const estimatedTotal =
    activeMethod === 'custom'
      ? 0
      : activeMethod === 'per_day'
        ? activePrice * safeDays
        : activePrice;

  const handleSelectService = (svcId: string) => {
    setSelectedServiceId(svcId);
    setSelectedPackageId('');
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedService) {
      setFormError('Please select a service first.');
      return;
    }
    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (phoneNumber.trim().length < 6) {
      setFormError('Please enter a valid phone number.');
      return;
    }
    if (!eventDate || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
      setFormError('Please select your event date.');
      return;
    }
    if (eventLocation.trim().length < 2) {
      setFormError('Please enter the event location.');
      return;
    }
    if (activeMethod === 'custom' && additionalMessage.trim().length < 5) {
      setFormError('Please briefly describe what you need for your custom quote.');
      return;
    }

    setSubmitting(true);
    try {
      const referenceNumber = generateReference('BAND');
      const docId = generateDocId('bkg');
      const daysToSave = activeMethod === 'per_day' ? safeDays : 1;
      const now = serverTimestamp();

      await setDoc(doc(db, 'bookings', docId), {
        referenceNumber,
        fullName: fullName.trim().slice(0, 120),
        phoneNumber: phoneNumber.trim().slice(0, 40),
        eventDate,
        eventLocation: eventLocation.trim().slice(0, 200),
        serviceId: selectedService.id.slice(0, 128),
        serviceNameSnapshot: selectedService.name.slice(0, 120),
        packageId: (selectedPackage?.id || '').slice(0, 128),
        packageNameSnapshot: (selectedPackage?.name || selectedService.name).slice(0, 120),
        priceSnapshot: Number(activePrice),
        pricingMethodSnapshot: activeMethod,
        numberOfDays: daysToSave,
        estimatedTotal: Number(estimatedTotal),
        additionalMessage: additionalMessage.trim().slice(0, 1000),
        status: 'Pending',
        adminNotes: '',
        createdAt: now,
        updatedAt: now,
      });

      setReceipt({
        referenceNumber,
        serviceName: selectedService.name,
        packageName: selectedPackage?.name || selectedService.name,
        eventDate,
        eventLocation: eventLocation.trim(),
        numberOfDays: daysToSave,
        pricingMethod: activeMethod,
        estimatedTotal,
        currency: settings.currency,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Booking submission error:', err);
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    const whatsappMsg = `Hello, I would like to book the band for ${receipt.serviceName} on ${formatDateShort(receipt.eventDate)} at ${receipt.eventLocation}. Reference: ${receipt.referenceNumber}.`;
    const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, whatsappMsg);

    return (
      <div className="min-h-[75vh] max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Booking Request Received</h1>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Your booking request has been received. The band owner will contact you to confirm availability and details.
            </p>
          </div>

          <div className="bg-[#FAF9F6] border border-stone-200 rounded-2xl p-5 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-stone-200">
              <span className="text-stone-500">Booking Reference</span>
              <span
                className="font-bold text-[#141413] text-base tabular-nums"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {receipt.referenceNumber}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-stone-500">Service</span>
              <span className="font-semibold text-[#141413] text-right">{receipt.serviceName}</span>
            </div>
            {receipt.packageName && receipt.packageName !== receipt.serviceName && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-stone-500">Package</span>
                <span className="font-medium text-[#141413] text-right">{receipt.packageName}</span>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <span className="text-stone-500">Event Date</span>
              <span className="font-medium text-[#141413]">{formatDateShort(receipt.eventDate)}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-stone-500">Location</span>
              <span className="font-medium text-[#141413] text-right">{receipt.eventLocation}</span>
            </div>
            {receipt.pricingMethod === 'per_day' && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-stone-500">Number of Days</span>
                <span className="font-medium text-[#141413] tabular-nums">{receipt.numberOfDays}</span>
              </div>
            )}
            <div className="flex items-center justify-between gap-4 pt-3 border-t border-stone-200">
              <span className="text-stone-600 font-medium">Estimated Price</span>
              <span
                className="font-bold text-amber-700 text-base tabular-nums"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {receipt.pricingMethod === 'custom'
                  ? 'To be confirmed by owner'
                  : formatCurrency(receipt.estimatedTotal, receipt.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-stone-500">Status</span>
              <span className="font-semibold text-amber-800">Pending Confirmation</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-12 px-5 rounded-xl bg-[#16A34A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#15803D] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat with the Owner on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="h-12 px-5 rounded-xl border border-stone-300 text-[#141413] text-sm font-semibold hover:bg-stone-100 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-28 space-y-8">
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-[#141413] min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Book {settings.bandName}</h1>
        <p className="text-sm sm:text-base text-stone-600 max-w-2xl leading-relaxed">
          {settings.bookingInstructions}
        </p>
      </div>

      {/* Step 1: Select Service */}
      <section className="space-y-4">
        <h2 className="text-lg sm:text-xl font-bold">1. Choose a Service</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeServices.map((svc) => {
            const active = selectedServiceId === svc.id;
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => handleSelectService(svc.id)}
                className={`text-left rounded-2xl border overflow-hidden transition-colors flex flex-col ${
                  active
                    ? 'border-amber-600 bg-amber-50/40 ring-2 ring-amber-500/30'
                    : 'border-stone-200 bg-white hover:border-stone-400'
                }`}
              >
                <div className="aspect-[16/9] w-full bg-stone-900 overflow-hidden">
                  <SafeImage
                    src={svc.imageUrl}
                    alt={svc.name}
                    fallbackLabel={svc.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col gap-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-[#141413] text-base">{svc.name}</span>
                    {active && (
                      <span className="text-xs font-semibold text-amber-800 shrink-0">Selected</span>
                    )}
                  </div>
                  <div
                    className="text-sm font-bold text-amber-700 tabular-nums"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {formatPriceWithMethod(svc.defaultPrice, svc.pricingMethod, settings.currency)}
                  </div>
                  <p className="text-xs text-stone-600 line-clamp-2 mt-1">{svc.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2 & 3: Optional Package + Form */}
      {selectedService && (
        <form onSubmit={(e) => void handleSubmit(e)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-5 sm:p-7 space-y-6">
            {matchingPackages.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-lg font-bold">2. Select a Package</h2>
                <div className="space-y-2">
                  {matchingPackages.map((pkg) => {
                    const isPicked = selectedPackageId === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedPackageId(isPicked ? '' : pkg.id)}
                        className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center justify-between gap-4 ${
                          isPicked
                            ? 'border-amber-600 bg-amber-50/50'
                            : 'border-stone-200 hover:border-stone-400'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-[#141413]">{pkg.name}</div>
                          <div className="text-xs text-stone-500 mt-0.5">{pkg.description}</div>
                        </div>
                        <div
                          className="text-sm font-bold text-amber-700 tabular-nums whitespace-nowrap shrink-0"
                          style={{ fontFamily: 'var(--font-mono)' }}
                        >
                          {formatPriceWithMethod(pkg.price, pkg.pricingMethod, settings.currency)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h2 className="text-lg font-bold">
                {matchingPackages.length > 0 ? '3. Enter Your Event Details' : '2. Enter Your Event Details'}
              </h2>

              <div className="space-y-1.5">
                <label htmlFor="bk-name" className="text-sm font-medium text-stone-800 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-stone-400" />
                  Full Name *
                </label>
                <input
                  id="bk-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={120}
                  placeholder="Enter your full name"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="bk-phone" className="text-sm font-medium text-stone-800 flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-stone-400" />
                    Phone Number *
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    maxLength={40}
                    placeholder="e.g. 024 000 0000"
                    className="w-full min-h-[48px] px-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="bk-date" className="text-sm font-medium text-stone-800 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-stone-400" />
                    Event Date *
                  </label>
                  <input
                    id="bk-date"
                    type="date"
                    required
                    min={getTodayIso()}
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bk-location" className="text-sm font-medium text-stone-800 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-stone-400" />
                  Event Location *
                </label>
                <input
                  id="bk-location"
                  type="text"
                  required
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  maxLength={200}
                  placeholder="Town, venue name, or area"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
                />
              </div>

              {activeMethod === 'per_day' && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                  <label htmlFor="bk-days" className="text-sm font-semibold text-amber-950 block">
                    How many days will the band be required? *
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setNumberOfDays((d) => Math.max(1, d - 1))}
                      className="w-11 h-11 rounded-xl bg-white border border-amber-300 font-bold text-lg text-[#141413] hover:bg-amber-100"
                      aria-label="Decrease days"
                    >
                      −
                    </button>
                    <input
                      id="bk-days"
                      type="number"
                      min={1}
                      max={30}
                      value={numberOfDays}
                      onChange={(e) => setNumberOfDays(Math.max(1, Math.min(30, Number(e.target.value) || 1)))}
                      className="w-20 h-11 text-center rounded-xl border border-amber-300 bg-white text-base font-bold tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setNumberOfDays((d) => Math.min(30, d + 1))}
                      className="w-11 h-11 rounded-xl bg-white border border-amber-300 font-bold text-lg text-[#141413] hover:bg-amber-100"
                      aria-label="Increase days"
                    >
                      +
                    </button>
                    <span className="text-xs text-amber-900">
                      × {formatCurrency(activePrice, settings.currency)} / day
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="bk-message" className="text-sm font-medium text-stone-800">
                  {activeMethod === 'custom'
                    ? 'Describe what you need *'
                    : 'Additional Information / Message (Optional)'}
                </label>
                <textarea
                  id="bk-message"
                  rows={4}
                  required={activeMethod === 'custom'}
                  value={additionalMessage}
                  onChange={(e) => setAdditionalMessage(e.target.value)}
                  maxLength={1000}
                  placeholder={
                    activeMethod === 'custom'
                      ? 'Share your event type, expected duration, special song requests, or setup details...'
                      : 'Time of event, special hymns/songs, or directions...'
                  }
                  className="w-full p-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white resize-y"
                />
              </div>
            </div>

            {formError && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Submitting Booking Request...' : 'Submit Booking Request'}
            </button>
          </div>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 space-y-4 lg:sticky lg:top-24">
            <h3 className="text-lg font-bold">Estimate Summary</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-stone-500">Service</span>
                <span className="font-semibold text-[#141413] text-right">{selectedService.name}</span>
              </div>
              {selectedPackage && (
                <div className="flex justify-between gap-4">
                  <span className="text-stone-500">Package</span>
                  <span className="font-medium text-[#141413] text-right">{selectedPackage.name}</span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span className="text-stone-500">Pricing Method</span>
                <span className="font-medium text-[#141413]">{getPricingMethodLabel(activeMethod)}</span>
              </div>
              {activeMethod !== 'custom' && (
                <div className="flex justify-between gap-4">
                  <span className="text-stone-500">Current Rate</span>
                  <span className="font-medium text-[#141413] tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
                    {formatCurrency(activePrice, settings.currency)}
                    {activeMethod === 'per_day' ? ' / day' : activeMethod === 'per_hour' ? ' / hr' : ''}
                  </span>
                </div>
              )}
              {activeMethod === 'per_day' && (
                <div className="flex justify-between gap-4">
                  <span className="text-stone-500">Days</span>
                  <span className="font-medium text-[#141413] tabular-nums">
                    {safeDays} {safeDays === 1 ? 'day' : 'days'}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-stone-200 flex items-baseline justify-between gap-4">
              <span className="text-sm font-semibold text-stone-700">Estimated Total</span>
              <span
                className="text-xl font-bold text-amber-700 tabular-nums text-right"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {activeMethod === 'custom'
                  ? 'TBD'
                  : formatCurrency(estimatedTotal, settings.currency)}
              </span>
            </div>

            {activeMethod === 'custom' && (
              <p className="text-xs text-stone-600 bg-stone-50 border border-stone-200 rounded-xl p-3">
                Price to be confirmed by the band owner.
              </p>
            )}

            <p className="text-xs text-stone-500 leading-relaxed">
              Submitting this form sends a <strong>Pending</strong> booking request. No payment is taken online and no account is required. Existing bookings keep the exact price shown at submission even if rates change later.
            </p>
          </aside>
        </form>
      )}
    </div>
  );
};
