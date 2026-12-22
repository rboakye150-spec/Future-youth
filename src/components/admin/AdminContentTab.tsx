import React, { useEffect, useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { db, getFriendlyErrorMessage } from '../../firebase';
import { useBandData } from '../../context/BandDataContext';
import { compressImageToDataUrl, generateDocId } from '../../utils/bandHelpers';
import { SafeImage } from '../SafeImage';
import { AdminTeamManager } from './AdminTeamManager';
import type { WebsiteSettings } from '../../types';

export type ContentSection = 'settings' | 'team' | 'gallery' | 'faqs' | 'chatbot';

export const AdminContentTab: React.FC<{ initialSection?: ContentSection }> = ({
  initialSection = 'settings',
}) => {
  const { settings, gallery, faqs, chatbotKnowledge, refreshPublicData } = useBandData();
  const [section, setSection] = useState<ContentSection>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);
  const [draft, setDraft] = useState<WebsiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Gallery add form
  const [galTitle, setGalTitle] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galType, setGalType] = useState<'image' | 'video'>('image');
  const [galUrl, setGalUrl] = useState('');

  // FAQ add form
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');

  // Chatbot Knowledge add form
  const [kbTitle, setKbTitle] = useState('');
  const [kbCategory, setKbCategory] = useState('General');
  const [kbContent, setKbContent] = useState('');

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await setDoc(doc(db, 'websiteSettings', 'main'), {
        bandName: draft.bandName.trim().slice(0, 100) || 'Future Youth Band',
        tagline: (draft.tagline || '').trim().slice(0, 220),
        heroSubtitle: (draft.heroSubtitle || '').trim().slice(0, 400),
        ownerName: (draft.ownerName || '').trim().slice(0, 100),
        phone: (draft.phone || '').trim().slice(0, 40),
        whatsappNumber: (draft.whatsappNumber || '').trim().slice(0, 40),
        email: (draft.email || '').trim().slice(0, 160),
        location: (draft.location || '').trim().slice(0, 180),
        currency: (draft.currency || 'GH₵').trim().slice(0, 10),
        aboutStory: (draft.aboutStory || '').trim().slice(0, 2000),
        mission: (draft.mission || '').trim().slice(0, 800),
        vision: (draft.vision || '').trim().slice(0, 800),
        experienceSummary: (draft.experienceSummary || '').trim().slice(0, 600),
        musicStyle: (draft.musicStyle || '').trim().slice(0, 400),
        eventTypes: (draft.eventTypes || '').trim().slice(0, 400),
        bookingInstructions: (draft.bookingInstructions || '').trim().slice(0, 1200),
        heroImageUrl: (draft.heroImageUrl || '').slice(0, 250000),
        logoUrl: (draft.logoUrl || '').slice(0, 250000),
        facebookUrl: (draft.facebookUrl || '').trim().slice(0, 300),
        instagramUrl: (draft.instagramUrl || '').trim().slice(0, 300),
        tiktokUrl: (draft.tiktokUrl || '').trim().slice(0, 300),
        youtubeUrl: (draft.youtubeUrl || '').trim().slice(0, 300),
        allowCustomQuote: Boolean(draft.allowCustomQuote),
        doubleBookingWarning: Boolean(draft.doubleBookingWarning),
        blockConfirmedDates: Boolean(draft.blockConfirmedDates),
        placeholderNote: (draft.placeholderNote || '').slice(0, 300),
        updatedAt: serverTimestamp(),
      });
      await refreshPublicData();
      setFeedback('Website content and settings saved! All WhatsApp links and pages updated.');
    } catch (err) {
      setFeedback(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSettingsImage = async (
    field: 'heroImageUrl' | 'logoUrl',
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await compressImageToDataUrl(file, field === 'heroImageUrl' ? 1080 : 480, 0.72);
      setDraft((prev) => ({ ...prev, [field]: url }));
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Image upload failed.');
    }
  };

  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galTitle.trim() || !galUrl.trim()) {
      setFeedback('Please provide a title and upload a photo or paste a video link.');
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const now = serverTimestamp();
      await setDoc(doc(db, 'gallery', generateDocId('gal')), {
        title: galTitle.trim().slice(0, 100),
        caption: galCaption.trim().slice(0, 300),
        mediaType: galType,
        url: galUrl.trim().slice(0, 250000),
        isActive: true,
        sortOrder: gallery.length + 1,
        createdAt: now,
        updatedAt: now,
      });
      setGalTitle('');
      setGalCaption('');
      setGalUrl('');
      await refreshPublicData();
      setFeedback('Gallery item added.');
    } catch (err) {
      setFeedback(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (faqQuestion.trim().length < 3 || faqAnswer.trim().length < 2) return;
    setSaving(true);
    setFeedback(null);
    try {
      const now = serverTimestamp();
      await setDoc(doc(db, 'faqs', generateDocId('faq')), {
        question: faqQuestion.trim().slice(0, 240),
        answer: faqAnswer.trim().slice(0, 1200),
        isActive: true,
        sortOrder: faqs.length + 1,
        createdAt: now,
        updatedAt: now,
      });
      setFaqQuestion('');
      setFaqAnswer('');
      await refreshPublicData();
      setFeedback('FAQ added! It is now visible publicly and available to the Band Assistant.');
    } catch (err) {
      setFeedback(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddKb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (kbTitle.trim().length < 2 || kbContent.trim().length < 5) return;
    setSaving(true);
    setFeedback(null);
    try {
      await setDoc(doc(db, 'chatbotKnowledge', generateDocId('kb')), {
        title: kbTitle.trim().slice(0, 120),
        category: kbCategory.trim().slice(0, 60) || 'General',
        content: kbContent.trim().slice(0, 1600),
        isActive: true,
        updatedAt: serverTimestamp(),
      });
      setKbTitle('');
      setKbContent('');
      await refreshPublicData();
      setFeedback('AI knowledge entry saved.');
    } catch (err) {
      setFeedback(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Content, Gallery & Settings</h2>
        <p className="text-sm text-stone-600">
          Update band info, WhatsApp number, About Us, FAQs, photos, and AI assistant notes.
        </p>
      </div>

      {/* Section tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'settings', label: 'Website & Settings' },
          { id: 'team', label: 'Owners & Admins' },
          { id: 'gallery', label: `Gallery (${gallery.length})` },
          { id: 'faqs', label: `FAQs (${faqs.length})` },
          { id: 'chatbot', label: `AI Knowledge (${chatbotKnowledge.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setSection(tab.id as ContentSection);
              setFeedback(null);
            }}
            className={`px-4 py-2 min-h-[42px] rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              section === tab.id
                ? 'bg-[#141413] text-white'
                : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="text-sm font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          {feedback}
        </div>
      )}

      {/* SETTINGS & WEBSITE CONTENT */}
      {section === 'settings' && (
        <form
          onSubmit={(e) => void handleSaveSettings(e)}
          className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Band Name *</label>
              <input
                type="text"
                required
                value={draft.bandName}
                onChange={(e) => setDraft({ ...draft, bandName: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Owner Name</label>
              <input
                type="text"
                value={draft.ownerName}
                onChange={(e) => setDraft({ ...draft, ownerName: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">
                WhatsApp Number (include country code, e.g. 233240000000)
              </label>
              <input
                type="tel"
                value={draft.whatsappNumber}
                onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                placeholder="233241234567"
                className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Phone Number</label>
              <input
                type="tel"
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                placeholder="+233 24 123 4567"
                className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Email (Optional)</label>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Currency Symbol</label>
              <input
                type="text"
                required
                value={draft.currency}
                onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Location</label>
              <input
                type="text"
                value={draft.location}
                onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                placeholder="Accra / Kumasi, Ghana"
                className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200 space-y-4">
            <h3 className="font-bold text-base">Hero & About Us</h3>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Hero Headline</label>
              <input
                type="text"
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Hero Description</label>
              <textarea
                rows={2}
                value={draft.heroSubtitle}
                onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Band Story (About Us)</label>
              <textarea
                rows={4}
                value={draft.aboutStory}
                onChange={(e) => setDraft({ ...draft, aboutStory: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">Mission</label>
                <textarea
                  rows={3}
                  value={draft.mission}
                  onChange={(e) => setDraft({ ...draft, mission: e.target.value })}
                  className="w-full p-3.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">Vision</label>
                <textarea
                  rows={3}
                  value={draft.vision}
                  onChange={(e) => setDraft({ ...draft, vision: e.target.value })}
                  className="w-full p-3.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">Music Style</label>
                <input
                  type="text"
                  value={draft.musicStyle}
                  onChange={(e) => setDraft({ ...draft, musicStyle: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 block">Events Performed</label>
                <input
                  type="text"
                  value={draft.eventTypes}
                  onChange={(e) => setDraft({ ...draft, eventTypes: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Experience Summary</label>
              <textarea
                rows={2}
                value={draft.experienceSummary}
                onChange={(e) => setDraft({ ...draft, experienceSummary: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700 block">Booking Instructions</label>
              <textarea
                rows={2}
                value={draft.bookingInstructions}
                onChange={(e) => setDraft({ ...draft, bookingInstructions: e.target.value })}
                className="w-full p-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-stone-700 block">Hero Image</label>
              <div className="flex items-center gap-3">
                <SafeImage
                  src={draft.heroImageUrl}
                  alt="Hero"
                  className="w-20 h-14 rounded-xl object-cover border border-stone-200"
                />
                <label className="h-10 px-3.5 rounded-xl border border-stone-300 bg-stone-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Replace Hero
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleSettingsImage('heroImageUrl', e)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-stone-700 block">Band Logo</label>
              <div className="flex items-center gap-3">
                <SafeImage
                  src={draft.logoUrl}
                  alt="Logo"
                  className="w-14 h-14 rounded-xl object-contain bg-white border border-stone-200 p-1"
                />
                <label className="h-10 px-3.5 rounded-xl border border-stone-300 bg-stone-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Replace Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleSettingsImage('logoUrl', e)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="url"
              value={draft.facebookUrl}
              onChange={(e) => setDraft({ ...draft, facebookUrl: e.target.value })}
              placeholder="Facebook URL (https://...)"
              className="h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
            />
            <input
              type="url"
              value={draft.instagramUrl}
              onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })}
              placeholder="Instagram URL (https://...)"
              className="h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
            />
            <input
              type="url"
              value={draft.tiktokUrl}
              onChange={(e) => setDraft({ ...draft, tiktokUrl: e.target.value })}
              placeholder="TikTok URL (https://...)"
              className="h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
            />
            <input
              type="url"
              value={draft.youtubeUrl}
              onChange={(e) => setDraft({ ...draft, youtubeUrl: e.target.value })}
              placeholder="YouTube URL (https://...)"
              className="h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
            />
          </div>

          <div className="pt-4 border-t border-stone-200 space-y-3">
            <label className="flex items-center gap-3 text-sm font-medium text-stone-800">
              <input
                type="checkbox"
                checked={draft.allowCustomQuote}
                onChange={(e) => setDraft({ ...draft, allowCustomQuote: e.target.checked })}
                className="w-5 h-5 accent-amber-600"
              />
              Enable "Custom Package / Request a Quote" option publicly
            </label>
            <label className="flex items-center gap-3 text-sm font-medium text-stone-800">
              <input
                type="checkbox"
                checked={draft.doubleBookingWarning}
                onChange={(e) => setDraft({ ...draft, doubleBookingWarning: e.target.checked })}
                className="w-5 h-5 accent-amber-600"
              />
              Warn owner when a date already has a Confirmed booking
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto h-12 px-8 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-stone-800 disabled:opacity-50"
          >
            {saving ? 'Saving Settings...' : 'Save Website Content & Settings'}
          </button>
        </form>
      )}

      {/* OWNERS & ADMINS */}
      {section === 'team' && <AdminTeamManager />}

      {/* GALLERY */}
      {section === 'gallery' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => void handleAddGallery(e)}
            className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4"
          >
            <h3 className="font-bold text-base">Add Photo or Video</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Title *"
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                className="h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
              <select
                value={galType}
                onChange={(e) => setGalType(e.target.value as 'image' | 'video')}
                className="h-11 px-3.5 rounded-xl border border-stone-300 text-sm bg-white"
              >
                <option value="image">Photo</option>
                <option value="video">Video link (YouTube etc.)</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Caption (optional)"
              value={galCaption}
              onChange={(e) => setGalCaption(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
            />
            {galType === 'image' && (
              <label className="h-11 px-4 rounded-xl border border-dashed border-stone-300 bg-stone-50 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4" />
                Upload Photo from Phone / Computer
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const compressed = await compressImageToDataUrl(file, 960, 0.7);
                      setGalUrl(compressed);
                    } catch (err) {
                      setFeedback(err instanceof Error ? err.message : 'Upload failed.');
                    }
                  }}
                  className="sr-only"
                />
              </label>
            )}
            <input
              type="text"
              placeholder={
                galType === 'video'
                  ? 'Paste YouTube or video URL (https://...)'
                  : 'Or paste image URL (https://...)'
              }
              value={galUrl.startsWith('data:') ? '' : galUrl}
              onChange={(e) => setGalUrl(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
            />
            {galUrl.startsWith('data:') && (
              <img src={galUrl} alt="Upload preview" className="w-24 h-20 object-cover rounded-xl" />
            )}
            <button
              type="submit"
              disabled={saving}
              className="h-11 px-5 rounded-xl bg-[#141413] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add to Gallery
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {gallery.map((item, idx) => (
              <div
                key={item.id}
                className="bg-white border border-stone-200 rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-stone-900">
                  {item.mediaType === 'image' ? (
                    <SafeImage
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-xs">
                      Video: {item.title}
                    </div>
                  )}
                </div>
                <div className="p-3.5 space-y-2 flex-1 flex flex-col">
                  <div className="font-semibold text-sm">{item.title}</div>
                  <div className="flex items-center justify-between gap-1 pt-2 mt-auto">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={async () => {
                          const prev = gallery[idx - 1];
                          await Promise.all([
                            updateDoc(doc(db, 'gallery', item.id), {
                              sortOrder: prev.sortOrder,
                              updatedAt: serverTimestamp(),
                            }),
                            updateDoc(doc(db, 'gallery', prev.id), {
                              sortOrder: item.sortOrder,
                              updatedAt: serverTimestamp(),
                            }),
                          ]);
                          await refreshPublicData();
                        }}
                        className="w-9 h-9 rounded-lg border border-stone-200 flex items-center justify-center disabled:opacity-30"
                        aria-label="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === gallery.length - 1}
                        onClick={async () => {
                          const next = gallery[idx + 1];
                          await Promise.all([
                            updateDoc(doc(db, 'gallery', item.id), {
                              sortOrder: next.sortOrder,
                              updatedAt: serverTimestamp(),
                            }),
                            updateDoc(doc(db, 'gallery', next.id), {
                              sortOrder: item.sortOrder,
                              updatedAt: serverTimestamp(),
                            }),
                          ]);
                          await refreshPublicData();
                        }}
                        className="w-9 h-9 rounded-lg border border-stone-200 flex items-center justify-center disabled:opacity-30"
                        aria-label="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateDoc(doc(db, 'gallery', item.id), {
                            isActive: !item.isActive,
                            updatedAt: serverTimestamp(),
                          });
                          await refreshPublicData();
                        }}
                        className="w-9 h-9 rounded-lg border border-stone-200 flex items-center justify-center"
                        aria-label="Toggle visibility"
                      >
                        {item.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm('Delete this gallery item?')) return;
                          await deleteDoc(doc(db, 'gallery', item.id));
                          await refreshPublicData();
                        }}
                        className="w-9 h-9 rounded-lg border border-rose-200 text-rose-700 flex items-center justify-center"
                        aria-label="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQS */}
      {section === 'faqs' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => void handleAddFaq(e)}
            className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-bold text-base">Add FAQ</h3>
            <input
              type="text"
              required
              placeholder="Question *"
              value={faqQuestion}
              onChange={(e) => setFaqQuestion(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
            />
            <textarea
              rows={3}
              required
              placeholder="Answer *"
              value={faqAnswer}
              onChange={(e) => setFaqAnswer(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-stone-300 text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="h-11 px-5 rounded-xl bg-[#141413] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add FAQ
            </button>
          </form>

          <div className="space-y-2.5">
            {faqs.map((faq, idx) => (
              <div
                key={faq.id}
                className="bg-white border border-stone-200 rounded-2xl p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-[#141413]">
                      {faq.question} {!faq.isActive && <span className="text-stone-400">(Hidden)</span>}
                    </h4>
                    <p className="text-xs sm:text-sm text-stone-600">{faq.answer}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={async () => {
                        const prev = faqs[idx - 1];
                        await Promise.all([
                          updateDoc(doc(db, 'faqs', faq.id), {
                            sortOrder: prev.sortOrder,
                            updatedAt: serverTimestamp(),
                          }),
                          updateDoc(doc(db, 'faqs', prev.id), {
                            sortOrder: faq.sortOrder,
                            updatedAt: serverTimestamp(),
                          }),
                        ]);
                        await refreshPublicData();
                      }}
                      className="w-9 h-9 rounded-lg border border-stone-200 flex items-center justify-center disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await updateDoc(doc(db, 'faqs', faq.id), {
                          isActive: !faq.isActive,
                          updatedAt: serverTimestamp(),
                        });
                        await refreshPublicData();
                      }}
                      className="w-9 h-9 rounded-lg border border-stone-200 flex items-center justify-center"
                      aria-label="Toggle visibility"
                    >
                      {faq.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm('Delete this FAQ?')) return;
                        await deleteDoc(doc(db, 'faqs', faq.id));
                        await refreshPublicData();
                      }}
                      className="w-9 h-9 rounded-lg border border-rose-200 text-rose-700 flex items-center justify-center"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CHATBOT KNOWLEDGE */}
      {section === 'chatbot' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => void handleAddKb(e)}
            className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3"
          >
            <h3 className="font-bold text-base">Add AI Band Assistant Knowledge</h3>
            <p className="text-xs text-stone-500">
              Add policies, travel fees, sound setup notes, or deposit rules so the Band Assistant answers accurately.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Topic Title *"
                value={kbTitle}
                onChange={(e) => setKbTitle(e.target.value)}
                className="h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
              <input
                type="text"
                placeholder="Category (e.g. Policy, Pricing)"
                value={kbCategory}
                onChange={(e) => setKbCategory(e.target.value)}
                className="h-11 px-3.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>
            <textarea
              rows={3}
              required
              placeholder="Approved fact the assistant may share..."
              value={kbContent}
              onChange={(e) => setKbContent(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-stone-300 text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="h-11 px-5 rounded-xl bg-[#141413] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Save Knowledge Entry
            </button>
          </form>

          <div className="space-y-2.5">
            {chatbotKnowledge.map((entry) => (
              <div
                key={entry.id}
                className="bg-white border border-stone-200 rounded-2xl p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs text-stone-500">{entry.category || 'General'}</div>
                  <h4 className="font-bold text-sm">{entry.title}</h4>
                  <p className="text-xs sm:text-sm text-stone-600">{entry.content}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Delete this AI knowledge entry?')) return;
                    await deleteDoc(doc(db, 'chatbotKnowledge', entry.id));
                    await refreshPublicData();
                  }}
                  className="w-9 h-9 rounded-lg border border-rose-200 text-rose-700 flex items-center justify-center shrink-0"
                  aria-label="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
