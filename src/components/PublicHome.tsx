import React from 'react';
import {
  ArrowRight,
  HelpCircle,
  Images,
  Info,
  MessageCircle,
  Music2,
  Phone,
  Users,
} from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import {
  buildWhatsAppUrl,
  formatPriceWithMethod,
  getPricingMethodLabel,
} from '../utils/bandHelpers';
import { SafeImage } from './SafeImage';
import type { PublicView } from '../types';

interface PublicHomeProps {
  onNavigate: (view: PublicView) => void;
  onSelectServiceForBooking: (serviceId: string, packageId?: string) => void;
}

export const PublicHome: React.FC<PublicHomeProps> = ({
  onNavigate,
  onSelectServiceForBooking,
}) => {
  const { settings, services, publicError } = useBandData();

  const activeServices = services.filter((s) => {
    if (!s.isActive) return false;
    if (s.pricingMethod === 'custom' && !settings.allowCustomQuote) return false;
    return true;
  });

  const generalWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello, I would like to make an enquiry about the band.',
  );

  const exploreCards: {
    view: PublicView;
    title: string;
    description: string;
    cta: string;
    icon: React.ReactNode;
  }[] = [
    {
      view: 'about',
      title: 'About Us',
      description: 'Read our story, mission, vision, music style, and event experience.',
      cta: 'Open About Us',
      icon: <Info className="w-5 h-5 text-amber-700" />,
    },
    {
      view: 'services',
      title: 'Services & Packages',
      description: 'Browse full event rates, wedding & funeral pricing, and ready-to-book packages.',
      cta: 'View Services',
      icon: <Music2 className="w-5 h-5 text-amber-700" />,
    },
    {
      view: 'gallery',
      title: 'Gallery',
      description: 'See photos and video highlights from our live performances.',
      cta: 'Open Gallery',
      icon: <Images className="w-5 h-5 text-amber-700" />,
    },
    {
      view: 'faq',
      title: 'FAQ',
      description: 'Find quick answers on pricing, funeral daily rates, and how booking works.',
      cta: 'Read FAQ',
      icon: <HelpCircle className="w-5 h-5 text-amber-700" />,
    },
    {
      view: 'contact',
      title: 'Contact',
      description: 'Phone, WhatsApp, location, email, and social links to reach us directly.',
      cta: 'Open Contact',
      icon: <Phone className="w-5 h-5 text-amber-700" />,
    },
    {
      view: 'join',
      title: 'Join the Band',
      description: 'Musicians, singers, and sound crew can apply online in minutes.',
      cta: 'Apply Now',
      icon: <Users className="w-5 h-5 text-amber-700" />,
    },
  ];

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
                  <div
                    className="text-lg sm:text-xl font-bold text-[#141413] tabular-nums mt-1"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {formatPriceWithMethod(svc.defaultPrice, svc.pricingMethod, settings.currency)}
                  </div>
                </button>
              ))}
          </div>
        </div>
      </section>

      {/* EXPLORE PAGES DIRECTORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-sm font-medium text-amber-700">Explore {settings.bandName}</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">
            Choose a page to view full details.
          </h2>
          <p className="text-sm sm:text-base text-stone-600">
            Every section opens in its own dedicated page for fast, clear browsing on phone or desktop.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {exploreCards.map((card) => (
            <button
              key={card.view}
              type="button"
              onClick={() => onNavigate(card.view)}
              className="group text-left bg-white border border-stone-200 rounded-2xl p-6 hover:border-amber-500 transition-colors flex flex-col gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200/70 flex items-center justify-center shrink-0">
                {card.icon}
              </div>
              <div className="space-y-1.5 flex-1">
                <h3 className="text-xl font-bold text-[#141413] group-hover:text-amber-700 transition-colors">
                  {card.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">{card.description}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 group-hover:text-amber-800 pt-1">
                {card.cta}
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* RECRUITMENT CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="bg-[#121110] text-white rounded-3xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-sm font-medium text-amber-400">Recruitment</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Ready to book us or join the band?
            </h2>
            <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
              Submit a booking request or musician application directly—no customer or applicant account is required.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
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
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15 transition-colors whitespace-nowrap"
            >
              Join the Band
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
