import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  Search,
  X,
} from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import {
  buildWhatsAppUrl,
  formatPriceWithMethod,
  getPricingMethodLabel,
  isValidSafeUrl,
  isYouTubeEmbedUrl,
} from '../utils/bandHelpers';
import { SafeImage } from './SafeImage';
import type { GalleryItem, PublicView } from '../types';

interface BackBarProps {
  onNavigate: (view: PublicView) => void;
}

const BackToHomeBar: React.FC<BackBarProps> = ({ onNavigate }) => (
  <button
    type="button"
    onClick={() => onNavigate('home')}
    className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-[#141413] min-h-[40px]"
  >
    <ArrowLeft className="w-4 h-4" />
    Back to Home
  </button>
);

interface PageNavProps {
  onNavigate: (view: PublicView) => void;
}

interface ServicesPageProps extends PageNavProps {
  onSelectServiceForBooking: (serviceId: string, packageId?: string) => void;
}

/* ==================== ABOUT US PAGE ==================== */
export const AboutPage: React.FC<PageNavProps> = ({ onNavigate }) => {
  const { settings } = useBandData();
  const hasPlaceholderAbout =
    settings.aboutStory.toLowerCase().includes('placeholder') ||
    settings.mission.toLowerCase().includes('placeholder');

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello, I would like to learn more about ${settings.bandName}.`,
  );

  return (
    <div className="bg-[#FAF9F6] text-[#141413] pb-20">
      <div className="bg-[#121110] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 text-sm font-medium text-stone-300 hover:text-white min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-sm font-medium text-amber-400">About Us</p>
              <h1
                className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-balance"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Built on live musicianship and dependable service.
              </h1>
              <p className="text-stone-300 text-base sm:text-lg leading-relaxed max-w-2xl">
                {settings.aboutStory}
              </p>
            </div>
            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-white/10 aspect-[4/3] bg-stone-900">
              <SafeImage
                src={settings.heroImageUrl}
                alt={settings.bandName}
                fallbackLabel={settings.bandName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        {hasPlaceholderAbout && (
          <p className="text-xs sm:text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            Starter placeholder content is shown here. Any authorized owner can update it anytime in Admin Dashboard → Settings.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-2.5">
            <h2 className="text-xl font-bold">Our Mission</h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">{settings.mission}</p>
          </div>
          <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-2.5">
            <h2 className="text-xl font-bold">Our Vision</h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">{settings.vision}</p>
          </div>
          <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-2.5">
            <h2 className="text-xl font-bold">Music Style</h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">{settings.musicStyle}</p>
          </div>
          <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-2.5">
            <h2 className="text-xl font-bold">Experience & Events</h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">{settings.experienceSummary}</p>
            <p className="text-xs sm:text-sm text-stone-500 pt-1">{settings.eventTypes}</p>
          </div>
        </div>

        <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold tracking-tight">Ready to work with {settings.bandName}?</h2>
            <p className="text-sm sm:text-base text-stone-600">
              Book us for your upcoming celebration or apply to join our musicians and crew.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('book')}
              className="h-12 px-6 rounded-xl bg-[#141413] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-stone-800"
            >
              Book Us
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('join')}
              className="h-12 px-6 rounded-xl bg-amber-500 text-[#141413] text-sm font-semibold hover:bg-amber-400"
            >
              Join the Band
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-12 px-6 rounded-xl bg-[#16A34A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#15803D]"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== SERVICES & PACKAGES PAGE ==================== */
export const ServicesPage: React.FC<ServicesPageProps> = ({
  onNavigate,
  onSelectServiceForBooking,
}) => {
  const { settings, services, packages } = useBandData();

  const activeServices = services.filter((s) => {
    if (!s.isActive) return false;
    if (s.pricingMethod === 'custom' && !settings.allowCustomQuote) return false;
    return true;
  });

  const activePackages = packages.filter((p) => {
    if (!p.isActive) return false;
    if (p.pricingMethod === 'custom' && !settings.allowCustomQuote) return false;
    return true;
  });

  return (
    <div className="bg-[#FAF9F6] text-[#141413] pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <div className="space-y-4">
          <BackToHomeBar onNavigate={onNavigate} />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-sm font-medium text-amber-700">Services & Pricing</p>
              <h1
                className="text-3xl sm:text-5xl font-bold tracking-tight text-balance"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Clear event rates, updated live by the owner.
              </h1>
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
                Select any service or package below to send a guest booking request—no account required.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('book')}
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-stone-800 self-start md:self-auto whitespace-nowrap"
            >
              Start a Booking
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeServices.map((svc, idx) => (
            <article
              key={svc.id}
              className="flex flex-col bg-white border border-stone-200 rounded-2xl overflow-hidden hover:border-amber-500/80 transition-colors"
            >
              <div className="aspect-[4/3] w-full bg-stone-900 overflow-hidden relative">
                <SafeImage
                  src={svc.imageUrl}
                  alt={svc.name}
                  fallbackLabel={svc.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 text-xs font-medium text-white/95">
                  {String(idx + 1).padStart(2, '0')}. {getPricingMethodLabel(svc.pricingMethod)}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col gap-4">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-[#141413]">{svc.name}</h2>
                  <div
                    className="text-xl font-bold text-amber-700 tabular-nums"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {formatPriceWithMethod(svc.defaultPrice, svc.pricingMethod, settings.currency)}
                  </div>
                </div>

                <p className="text-sm text-stone-600 leading-relaxed">{svc.description}</p>

                {svc.includedItems && svc.includedItems.length > 0 && (
                  <ul className="space-y-1.5 text-sm text-stone-700">
                    {svc.includedItems.slice(0, 6).map((item, i) => (
                      <li key={`${svc.id}-inc-${i}`} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {svc.notes && (
                  <p className="text-xs text-stone-500 leading-relaxed">{svc.notes}</p>
                )}

                <div className="pt-2 mt-auto">
                  <button
                    type="button"
                    onClick={() => onSelectServiceForBooking(svc.id)}
                    className="w-full h-11 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-stone-800 transition-colors"
                  >
                    {svc.pricingMethod === 'custom' ? 'Request a Quote' : `Book ${svc.name}`}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {activePackages.length > 0 && (
          <section className="pt-10 border-t border-stone-200 space-y-6">
            <div className="space-y-1">
              <p className="text-sm font-medium text-amber-700">Packages</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Ready-to-book arrangements
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activePackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-xs text-stone-500">
                      {getPricingMethodLabel(pkg.pricingMethod)}
                    </div>
                    <h3 className="text-lg font-bold text-[#141413]">{pkg.name}</h3>
                    <p className="text-sm text-stone-600">{pkg.description}</p>
                    {pkg.includedItems && pkg.includedItems.length > 0 && (
                      <p className="text-xs text-stone-500">
                        Includes: {pkg.includedItems.join(' · ')}
                      </p>
                    )}
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                    <div
                      className="text-lg font-bold text-[#141413] tabular-nums whitespace-nowrap"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {formatPriceWithMethod(pkg.price, pkg.pricingMethod, settings.currency)}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectServiceForBooking(
                          pkg.serviceId || activeServices[0]?.id || 'wedding',
                          pkg.id,
                        )
                      }
                      className="h-10 px-4 rounded-xl bg-amber-500 text-[#141413] text-sm font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap"
                    >
                      Select Package
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

/* ==================== GALLERY PAGE ==================== */
export const GalleryPage: React.FC<PageNavProps> = ({ onNavigate }) => {
  const { gallery } = useBandData();
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');

  const activeGallery = useMemo(
    () =>
      gallery.filter((g) => {
        if (!g.isActive) return false;
        if (filter !== 'all' && g.mediaType !== filter) return false;
        return true;
      }),
    [gallery, filter],
  );

  return (
    <div className="bg-[#FAF9F6] text-[#141413] pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <div className="space-y-4">
          <BackToHomeBar onNavigate={onNavigate} />
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-sm font-medium text-amber-700">Gallery</p>
              <h1
                className="text-3xl sm:text-5xl font-bold tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Moments from live performances.
              </h1>
              <p className="text-sm sm:text-base text-stone-600">
                Photos and video highlights curated by the band owners.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {(['all', 'image', 'video'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`h-10 px-4 rounded-xl text-xs font-semibold capitalize transition-colors ${
                    filter === key
                      ? 'bg-[#141413] text-white'
                      : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  {key === 'all' ? 'All' : key === 'image' ? 'Photos' : 'Videos'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {activeGallery.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-sm text-stone-500">
            No {filter === 'all' ? 'gallery items' : filter === 'image' ? 'photos' : 'videos'} added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeGallery.map((item) => {
              const embedUrl = item.mediaType === 'video' ? isYouTubeEmbedUrl(item.url) : null;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="group text-left bg-white border border-stone-200 rounded-2xl overflow-hidden hover:border-amber-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <div className="aspect-[4/3] w-full bg-stone-900 relative overflow-hidden">
                    {item.mediaType === 'video' ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-stone-900 text-white gap-2 p-4">
                        <div className="w-12 h-12 rounded-full bg-amber-500 text-[#141413] flex items-center justify-center">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </div>
                        <span className="text-xs text-stone-300">
                          {embedUrl ? 'Tap to watch video' : 'External video link'}
                        </span>
                      </div>
                    ) : (
                      <SafeImage
                        src={item.url}
                        alt={item.title}
                        fallbackLabel={item.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    )}
                  </div>
                  <div className="p-4 space-y-1">
                    <h2 className="font-semibold text-[#141413] text-sm sm:text-base">{item.title}</h2>
                    {item.caption && (
                      <p className="text-xs sm:text-sm text-stone-600 line-clamp-2">{item.caption}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* LIGHTBOX MODAL */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
        >
          <div
            className="max-w-3xl w-full bg-[#141413] text-white rounded-2xl overflow-hidden border border-stone-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-800">
              <h3 className="font-semibold text-sm sm:text-base truncate">{lightboxItem.title}</h3>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close preview"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-300 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-black flex items-center justify-center">
              {lightboxItem.mediaType === 'video' ? (
                isYouTubeEmbedUrl(lightboxItem.url) ? (
                  <iframe
                    src={isYouTubeEmbedUrl(lightboxItem.url) || ''}
                    title={lightboxItem.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <a
                    href={isValidSafeUrl(lightboxItem.url) ? lightboxItem.url : '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl bg-amber-500 text-[#141413] text-sm font-semibold"
                  >
                    Open Video Link
                  </a>
                )
              ) : (
                <SafeImage
                  src={lightboxItem.url}
                  alt={lightboxItem.title}
                  className="max-h-[70vh] w-full object-contain"
                />
              )}
            </div>
            {lightboxItem.caption && (
              <p className="px-4 py-3 text-sm text-stone-300">{lightboxItem.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ==================== FAQ PAGE ==================== */
export const FaqPage: React.FC<PageNavProps> = ({ onNavigate }) => {
  const { settings, faqs } = useBandData();
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFaqs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return faqs
      .filter((f) => f.isActive)
      .filter(
        (f) =>
          !q ||
          f.question.toLowerCase().includes(q) ||
          f.answer.toLowerCase().includes(q),
      );
  }, [faqs, searchTerm]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello, I have a question about booking the band.',
  );

  return (
    <div className="bg-[#FAF9F6] text-[#141413] pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <div className="space-y-4">
          <BackToHomeBar onNavigate={onNavigate} />
          <div className="space-y-2">
            <p className="text-sm font-medium text-amber-700">FAQ</p>
            <h1
              className="text-3xl sm:text-5xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Frequently asked questions
            </h1>
            <p className="text-sm sm:text-base text-stone-600">
              Quick answers about bookings, pricing, funeral daily rates, and joining {settings.bandName}.
            </p>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search questions..."
            className="w-full h-12 pl-11 pr-4 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600"
          />
        </div>

        {filteredFaqs.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-sm text-stone-500">
            No matching questions found. Ask us directly on WhatsApp or use the Band Assistant below.
          </div>
        ) : (
          <div className="divide-y divide-stone-200 border border-stone-200 rounded-2xl overflow-hidden bg-white">
            {filteredFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 min-h-[56px] text-left hover:bg-stone-50 transition-colors"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#141413]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-stone-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm text-stone-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="bg-[#121110] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1">
            <h2 className="text-xl font-bold">Still have a question?</h2>
            <p className="text-sm text-stone-300">
              Reach out directly on WhatsApp or open the Band Assistant button below.
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 px-6 rounded-xl bg-[#16A34A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#15803D] shrink-0 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
};

/* ==================== CONTACT PAGE ==================== */
export const ContactPage: React.FC<PageNavProps> = ({ onNavigate }) => {
  const { settings } = useBandData();

  const generalWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello, I would like to make an enquiry about the band.',
  );

  const socialLinks = [
    { label: 'Facebook', url: settings.facebookUrl },
    { label: 'Instagram', url: settings.instagramUrl },
    { label: 'TikTok', url: settings.tiktokUrl },
    { label: 'YouTube', url: settings.youtubeUrl },
  ].filter((s) => s.url && isValidSafeUrl(s.url));

  return (
    <div className="bg-[#FAF9F6] text-[#141413] pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <div className="space-y-4">
          <BackToHomeBar onNavigate={onNavigate} />
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-medium text-amber-700">Contact</p>
            <h1
              className="text-3xl sm:text-5xl font-bold tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Reach the band owner directly.
            </h1>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Have a question about an event date, sound setup, or custom arrangement? Reach out by WhatsApp, phone, or email anytime.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-[#121110] text-white rounded-3xl p-6 sm:p-8 space-y-5">
            <h2 className="text-2xl font-bold">Fastest way to reach us</h2>
            <p className="text-sm text-stone-300 leading-relaxed">
              Tap below to open WhatsApp directly with our team, or submit an online booking request with zero account needed.
            </p>
            <div className="space-y-3 pt-1">
              <a
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 px-6 rounded-xl bg-[#16A34A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#15803D] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => onNavigate('book')}
                className="w-full h-12 px-6 rounded-xl bg-amber-500 text-[#141413] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-amber-400 transition-colors"
              >
                Book the Band
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
                <Phone className="w-4 h-4 text-amber-600" />
                Phone
              </div>
              {settings.phone ? (
                <a
                  href={`tel:${settings.phone}`}
                  className="text-base sm:text-lg font-semibold text-[#141413] hover:text-amber-700 tabular-nums"
                >
                  {settings.phone}
                </a>
              ) : (
                <p className="text-sm text-stone-500">Add phone number in Admin Settings</p>
              )}
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
                <MessageCircle className="w-4 h-4 text-[#16A34A]" />
                WhatsApp
              </div>
              {settings.whatsappNumber ? (
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base sm:text-lg font-semibold text-[#141413] hover:text-[#16A34A] tabular-nums"
                >
                  {settings.whatsappNumber}
                </a>
              ) : (
                <p className="text-sm text-stone-500">Add WhatsApp number in Admin Settings</p>
              )}
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
                <MapPin className="w-4 h-4 text-amber-600" />
                Location
              </div>
              <p className="text-sm sm:text-base font-medium text-[#141413]">
                {settings.location || 'Update location in Admin Settings'}
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
                <Mail className="w-4 h-4 text-amber-600" />
                Email
              </div>
              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="text-sm sm:text-base font-medium text-[#141413] hover:text-amber-700 break-all"
                >
                  {settings.email}
                </a>
              ) : (
                <p className="text-sm text-stone-500">Optional — add in Admin Settings</p>
              )}
            </div>

            {socialLinks.length > 0 && (
              <div className="sm:col-span-2 bg-white border border-stone-200 rounded-2xl p-6 flex flex-wrap items-center gap-4">
                <span className="text-xs font-medium text-stone-500">Follow us:</span>
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-[#141413] hover:text-amber-700 underline underline-offset-4"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
