import React, { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Upload,
  AlertCircle,
  X,
} from 'lucide-react';
import { db, getFriendlyErrorMessage } from '../firebase';
import { useBandData } from '../context/BandDataContext';
import {
  buildWhatsAppUrl,
  compressImageToDataUrl,
  generateDocId,
  generateReference,
} from '../utils/bandHelpers';
import type { PublicView } from '../types';

interface JoinBandPageProps {
  onNavigate: (view: PublicView) => void;
}

const ROLE_OPTIONS = [
  'Lead Vocalist / Singer',
  'Backing Vocalist',
  'Saxophonist',
  'Trumpeter',
  'Trombonist',
  'Keyboardist / Pianist',
  'Lead / Rhythm Guitarist',
  'Bass Guitarist',
  'Drummer',
  'Percussionist',
  'Sound Engineer / Crew',
  'Other Instrument / Role',
];

export const JoinBandPage: React.FC<JoinBandPageProps> = ({ onNavigate }) => {
  const { settings } = useBandData();

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [location, setLocation] = useState('');
  const [instrumentRole, setInstrumentRole] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [yearsExperience, setYearsExperience] = useState('1');
  const [previousBandExperience, setPreviousBandExperience] = useState('');
  const [availability, setAvailability] = useState('');
  const [introduction, setIntroduction] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoLoading, setPhotoLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [appRef, setAppRef] = useState<string | null>(null);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setPhotoLoading(true);
    try {
      const compressed = await compressImageToDataUrl(file, 640, 0.7);
      setPhotoUrl(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setPhotoLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const roleFinal =
      instrumentRole === 'Other Instrument / Role'
        ? customRole.trim()
        : instrumentRole.trim();

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phoneNumber.trim().length < 6) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (location.trim().length < 2) {
      setError('Please enter your location.');
      return;
    }
    if (roleFinal.length < 2) {
      setError('Please select or enter your instrument or role.');
      return;
    }
    if (availability.trim().length < 2) {
      setError('Please share your availability (e.g. Weekends, evenings).');
      return;
    }
    if (introduction.trim().length < 5) {
      setError('Please write a short introduction about yourself.');
      return;
    }

    setSubmitting(true);
    try {
      const referenceNumber = generateReference('APP');
      const docId = generateDocId('app');
      const now = serverTimestamp();

      await setDoc(doc(db, 'workerApplications', docId), {
        referenceNumber,
        fullName: fullName.trim().slice(0, 120),
        phoneNumber: phoneNumber.trim().slice(0, 40),
        location: location.trim().slice(0, 180),
        instrumentRole: roleFinal.slice(0, 120),
        yearsExperience: Math.max(0, Math.min(80, Number(yearsExperience) || 0)),
        previousBandExperience: previousBandExperience.trim().slice(0, 800),
        availability: availability.trim().slice(0, 200),
        introduction: introduction.trim().slice(0, 1200),
        photoUrl: photoUrl.slice(0, 250000),
        status: 'New',
        adminNotes: '',
        createdAt: now,
        updatedAt: now,
      });

      setAppRef(referenceNumber);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Worker application error:', err);
      setError(getFriendlyErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (appRef) {
    const whatsappUrl = buildWhatsAppUrl(
      settings.whatsappNumber,
      `Hello, I am interested in joining the band. My application reference is ${appRef}.`,
    );

    return (
      <div className="min-h-[75vh] max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-10 space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Application Received</h1>
            <p className="text-stone-600 leading-relaxed">
              Thank you for your interest in joining our band. Your application has been received.
            </p>
          </div>
          <div className="bg-[#FAF9F6] border border-stone-200 rounded-2xl p-5 flex items-center justify-between gap-4">
            <span className="text-sm text-stone-500">Application Reference</span>
            <span
              className="text-base font-bold text-[#141413] tabular-nums"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {appRef}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-12 px-5 rounded-xl bg-[#16A34A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#15803D] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Follow Up on WhatsApp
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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-28 space-y-6">
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-[#141413] min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Join {settings.bandName}</h1>
        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
          This application is for musicians, singers, performers, and crew who want to work with the band. No account is required.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="app-name" className="text-sm font-medium text-stone-800">
              Full Name *
            </label>
            <input
              id="app-name"
              type="text"
              required
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              className="w-full min-h-[48px] px-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="app-phone" className="text-sm font-medium text-stone-800">
              Phone Number *
            </label>
            <input
              id="app-phone"
              type="tel"
              required
              maxLength={40}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="e.g. 024 000 0000"
              className="w-full min-h-[48px] px-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="app-location" className="text-sm font-medium text-stone-800">
              Location *
            </label>
            <input
              id="app-location"
              type="text"
              required
              maxLength={180}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City or town"
              className="w-full min-h-[48px] px-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="app-years" className="text-sm font-medium text-stone-800">
              Years of Experience *
            </label>
            <input
              id="app-years"
              type="number"
              required
              min={0}
              max={80}
              value={yearsExperience}
              onChange={(e) => setYearsExperience(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl border border-stone-300 bg-stone-50 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="app-role" className="text-sm font-medium text-stone-800">
            Instrument / Role *
          </label>
          <select
            id="app-role"
            required
            value={instrumentRole}
            onChange={(e) => setInstrumentRole(e.target.value)}
            className="w-full min-h-[48px] px-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
          >
            <option value="">Select instrument or role...</option>
            {ROLE_OPTIONS.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        {instrumentRole === 'Other Instrument / Role' && (
          <div className="space-y-1.5">
            <label htmlFor="app-custom-role" className="text-sm font-medium text-stone-800">
              Specify Instrument / Role *
            </label>
            <input
              id="app-custom-role"
              type="text"
              required
              maxLength={120}
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              placeholder="e.g. Violinist, Coordinator"
              className="w-full min-h-[48px] px-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="app-availability" className="text-sm font-medium text-stone-800">
            Availability *
          </label>
          <input
            id="app-availability"
            type="text"
            required
            maxLength={200}
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            placeholder="e.g. Fridays, Saturdays, Sundays, or flexible"
            className="w-full min-h-[48px] px-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="app-prev" className="text-sm font-medium text-stone-800">
            Previous Band Experience (Optional)
          </label>
          <textarea
            id="app-prev"
            rows={2}
            maxLength={800}
            value={previousBandExperience}
            onChange={(e) => setPreviousBandExperience(e.target.value)}
            placeholder="Bands, churches, or events you have played with"
            className="w-full p-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="app-intro" className="text-sm font-medium text-stone-800">
            Short Introduction *
          </label>
          <textarea
            id="app-intro"
            rows={3}
            required
            maxLength={1200}
            value={introduction}
            onChange={(e) => setIntroduction(e.target.value)}
            placeholder="Tell us about your musical background and why you would like to join"
            className="w-full p-4 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 focus:bg-white"
          />
        </div>

        {/* Optional Photo */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-stone-800 block">
            Optional Photo
          </label>
          {photoUrl ? (
            <div className="relative inline-block">
              <img
                src={photoUrl}
                alt="Applicant preview"
                className="w-28 h-28 rounded-2xl object-cover border border-stone-200"
              />
              <button
                type="button"
                onClick={() => setPhotoUrl('')}
                aria-label="Remove photo"
                className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#141413] text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="flex items-center justify-center gap-2 min-h-[52px] px-4 rounded-xl border border-dashed border-stone-300 bg-stone-50 text-sm font-medium text-stone-700 hover:bg-stone-100 cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              <span>{photoLoading ? 'Preparing image...' : 'Upload Photo (optional)'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handlePhotoChange(e)}
                className="sr-only"
              />
            </label>
          )}
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || photoLoading}
          className="w-full h-12 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-50 transition-colors"
        >
          {submitting ? 'Submitting Application...' : 'Submit Application'}
        </button>
      </form>
    </div>
  );
};
