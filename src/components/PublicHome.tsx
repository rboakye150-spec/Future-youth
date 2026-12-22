import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Play,
  ShieldCheck,
  X,
  Check,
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

interface PublicHomeProps {
  onNavigate: (view: PublicView, sectionId?: string) => void;
  onSelectServiceForBooking: (serviceId: string, packageId?: string) => void;
}

export const PublicHome: React.FC<PublicHomeProps> = ({
  onNavigate,
  onSelectServiceForBooking,
}) => {
  const { settings, services, packages, gallery, faqs, publicError } = useBandData();
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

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

  const activeGallery = gallery.filter((g) => g.isActive);
  const activeFaqs = faqs.filter((f) => f.isActive);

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

  const hasPlaceholderAbout =
    settings.aboutStory.toLowerCase().includes('placeholder') ||
    settings.mission.toLowerCase().includes('placeholder');

  return (
    <div className="bg-[#FAF9F6] text-[#141413]">
      {publicError && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs text-amber-900">
          {publicError}
        </div>
      )}

      {/* HERO SECTION */}
      <section className="relative bg-[#121110] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Hero Copy */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={settings.logoUrl}
                  alt={settings.bandName}
                  loading="eager"
                  className="w-14 h-14 rounded-xl bg-white p-1.5 object-contain shrink-0"
                />
                <div className="text-sm text-stone-300 leading-snug">
                  <div className="font-semibold text-white">{settings.bandName}</div>
                  <div>{settings.location || 'Live Music Ensemble'}</div>
                </div>
              </div>

              <h1
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.06] text-balance"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {settings.tagline || 'Live music crafted for celebrations, worship, and tribute.'}
              </h1>

              <p className="text-base sm:text-lg text-stone-300 leading-relaxed max-w-xl">
                {settings.heroSubtitle}
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('book')}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-amber-500 text-[#141413] text-sm font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap"
                >
                  Book Us
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('join')}
                  className="inline-flex items-center justify-center h-12 px-6 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15 transition-colors whitespace-nowrap"
                >
                  Join the Band
                </button>
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#16A34A] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  Chat on WhatsApp
                </a>
              </div>

              <div className="pt-2 text-xs sm:text-sm text-stone-400 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>No customer account required</span>
                <span aria-hidden="true">·</span>
                <span>Instant booking reference</span>
                <span aria-hidden="true">·</span>
                <span>Owner confirms availability</span>
              </div>
            </div>

            {/* Hero Stage Image */}
            <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-white/10 min-h-[280px] sm:min-h-[360px] lg:min-h-[430px]">
              <SafeImage
                src={settings.heroImageUrl}
                alt={`${settings.bandName} performing live on stage`}
                fallbackLabel={settings.bandName}
                loading="eager"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                <div className="text-xs sm:text-sm text-stone-200">
                  <div className="font-semibold text-white">Weddings · Funerals · Floating · Church</div>
                  <div className="text-stone-300">Transparent starting rates managed live by the owner</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK SERVICES OVERVIEW STRIP */}
      <section className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {activeServices
              .filter((s) => s.pricingMethod !== 'custom')
              .slice(0, 4)
              .map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => onSelectServiceForBooking(svc.id)}
                  className="text-left p-4 rounded-xl border border-stone-200/80 hover:border-amber-500 transition-colors bg-[#FAF9F6]/60 group"
                >
                  <div className="text-xs text-stone-500 mb-1">
                    {getPricingMethodLabel(svc.pricingMethod)}
                  </div>
                  <div className="font-semibold text-[#141413] text-sm sm:text-base group-hover:text-amber-700 transition-colors">
                    {svc.name}
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-[#141413] tabular-nums mt-1" style={{ fontFamily: 'var(--font-mono)' }}>
                    {formatPriceWithMethod(svc.defaultPrice, svc.pricingMethod, settings.currency)}
                  </div>
                </button>
              ))}
          </div>
        </div>
      </section>

      {/* ABOUT THE BAND */}
      <section id="about" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-sm font-medium text-amber-700">About the Band</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              Built on live musicianship and dependable service.
            </h2>
            <p className="text-stone-600 leading-relaxed">{settings.aboutStory}</p>
            {hasPlaceholderAbout && (
              <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
                Starter placeholder content is shown here. The band owner can replace it anytime in Admin Dashboard → Website Content.
              </p>
            )}
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-2">
              <h3 className="text-lg font-bold">Mission</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{settings.mission}</p>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-2">
              <h3 className="text-lg font-bold">Vision</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{settings.vision}</p>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-2">
              <h3 className="text-lg font-bold">Music Style</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{settings.musicStyle}</p>
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-2">
              <h3 className="text-lg font-bold">Experience & Events</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{settings.experienceSummary}</p>
              <p className="text-xs text-stone-500 pt-1">{settings.eventTypes}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="scroll-mt-20 bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-sm font-medium text-amber-700">Services & Pricing</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">
                Clear event rates, updated directly by the owner.
              </h2>
              <p className="text-stone-600">
                Select any service below to submit a guest booking request without creating an account.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('book')}
              className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-stone-800 transition-colors self-start md:self-auto whitespace-nowrap"
            >
              Start a Booking
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeServices.map((svc, idx) => (
              <article
                key={svc.id}
                className="flex flex-col bg-[#FAF9F6] border border-stone-200 rounded-2xl overflow-hidden hover:border-amber-500/80 transition-colors"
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
                    <h3 className="text-xl font-bold text-[#141413]">{svc.name}</h3>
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
                      {svc.includedItems.slice(0, 5).map((item, i) => (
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

          {/* PACKAGES SUBSECTION */}
          {activePackages.length > 0 && (
            <div id="packages" className="scroll-mt-24 pt-8 border-t border-stone-200 space-y-6">
              <div className="space-y-1">
                <p className="text-sm font-medium text-amber-700">Packages</p>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Ready-to-book arrangements
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activePackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="text-xs text-stone-500">
                        {getPricingMethodLabel(pkg.pricingMethod)}
                      </div>
                      <h4 className="text-lg font-bold text-[#141413]">{pkg.name}</h4>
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
                        onClick={() => onSelectServiceForBooking(pkg.serviceId || activeServices[0]?.id || 'wedding', pkg.id)}
                        className="h-10 px-4 rounded-xl bg-amber-500 text-[#141413] text-sm font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap"
                      >
                        Select Package
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* GALLERY */}
      <section id="gallery" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-sm font-medium text-amber-700">Gallery</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Moments from live performances.
          </h2>
          <p className="text-stone-600">
            Photos and video highlights curated by the band owner.
          </p>
        </div>

        {activeGallery.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center text-sm text-stone-500">
            Gallery photos will appear here once added in the Admin Dashboard.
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
                      embedUrl ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-stone-900 text-white gap-2 p-4">
                          <div className="w-12 h-12 rounded-full bg-amber-500 text-[#141413] flex items-center justify-center">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </div>
                          <span className="text-xs text-stone-300">Tap to watch video</span>
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-stone-900 text-white gap-2 p-4">
                          <Play className="w-8 h-8 text-amber-400" />
                          <span className="text-xs text-stone-300">External video link</span>
                        </div>
                      )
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
                    <h3 className="font-semibold text-[#141413] text-sm sm:text-base">{item.title}</h3>
                    {item.caption && (
                      <p className="text-xs sm:text-sm text-stone-600 line-clamp-2">{item.caption}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* JOIN THE BAND BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="bg-[#121110] text-white rounded-3xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-sm font-medium text-amber-400">Recruitment</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Are you a musician, vocalist, or sound crew member?
            </h2>
            <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
              Apply to join {settings.bandName} in minutes. No account is required—share your instrument or role, experience, and availability.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('join')}
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-amber-500 text-[#141413] text-sm font-semibold hover:bg-amber-400 transition-colors whitespace-nowrap"
            >
              Join the Band
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                'Hello, I am interested in joining the band.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Message on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 bg-white border-y border-stone-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-8">
          <div className="space-y-2 text-center">
            <p className="text-sm font-medium text-amber-700">FAQ</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Frequently asked questions
            </h2>
          </div>

          <div className="divide-y divide-stone-200 border border-stone-200 rounded-2xl overflow-hidden bg-[#FAF9F6]">
            {activeFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 min-h-[56px] text-left hover:bg-stone-100/70 transition-colors"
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
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-sm font-medium text-amber-700">Contact</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Reach the band owner directly.
            </h2>
            <p className="text-stone-600 leading-relaxed">
              Have a question about an event date, sound setup, or custom arrangement? Reach out by WhatsApp or phone anytime.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#16A34A] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                Chat with the Owner on WhatsApp
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
                <Phone className="w-4 h-4 text-amber-600" />
                Phone
              </div>
              {settings.phone ? (
                <a
                  href={`tel:${settings.phone}`}
                  className="text-base font-semibold text-[#141413] hover:text-amber-700 tabular-nums"
                >
                  {settings.phone}
                </a>
              ) : (
                <p className="text-sm text-stone-500">Add phone number in Admin Settings</p>
              )}
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
                <MessageCircle className="w-4 h-4 text-[#16A34A]" />
                WhatsApp
              </div>
              {settings.whatsappNumber ? (
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base font-semibold text-[#141413] hover:text-[#16A34A] tabular-nums"
                >
                  {settings.whatsappNumber}
                </a>
              ) : (
                <p className="text-sm text-stone-500">Add WhatsApp number in Admin Settings</p>
              )}
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
                <MapPin className="w-4 h-4 text-amber-600" />
                Location
              </div>
              <p className="text-sm sm:text-base font-medium text-[#141413]">
                {settings.location || 'Update location in Admin Settings'}
              </p>
            </div>

            <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-1.5">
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
              <div className="sm:col-span-2 bg-white border border-stone-200 rounded-2xl p-5 flex flex-wrap items-center gap-4">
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
      </section>

      {/* QUIET FOOTER */}
      <footer className="bg-[#121110] text-stone-300 border-t border-stone-800 pb-24 sm:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <SafeImage
                src={settings.logoUrl}
                alt={settings.bandName}
                className="w-8 h-8 rounded-lg bg-white p-0.5 object-contain"
              />
              <span className="text-white font-bold text-base" style={{ fontFamily: 'var(--font-display)' }}>
                {settings.bandName}
              </span>
            </div>
            <p className="text-xs text-stone-400">
              © {new Date().getFullYear()} {settings.bandName}. All rights reserved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <button
              type="button"
              onClick={() => onNavigate('book')}
              className="hover:text-white transition-colors"
            >
              Book Us
            </button>
            <button
              type="button"
              onClick={() => onNavigate('join')}
              className="hover:text-white transition-colors"
            >
              Join the Band
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home', 'services')}
              className="hover:text-white transition-colors"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Dashboard
            </button>
          </div>
        </div>
      </footer>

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
